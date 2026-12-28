package scoring

import (
	"encoding/json"
	"os"
	"reflect"
	"sort"
	"testing"
)

type parityFixture struct {
	TestID   string             `json:"testId"`
	Pattern  string             `json:"pattern"`
	Answers  map[string]float64 `json:"answers"`
	Computed json.RawMessage    `json:"computed"`
}

func TestBrowserParity(t *testing.T) {
	data, err := os.ReadFile("testdata/parity.json")
	if err != nil {
		t.Fatal(err)
	}
	var fixtures []parityFixture
	if err := json.Unmarshal(data, &fixtures); err != nil {
		t.Fatal(err)
	}
	if len(fixtures) == 0 {
		t.Fatal("no parity fixtures")
	}

	seen := make(map[string]bool)
	for _, fixture := range fixtures {
		fixture := fixture
		seen[fixture.TestID] = true
		t.Run(fixture.TestID+"/"+fixture.Pattern, func(t *testing.T) {
			actual, err := Compute(fixture.TestID, fixture.Answers)
			if err != nil {
				t.Fatalf("Compute: %v", err)
			}
			actualJSON, err := json.Marshal(actual)
			if err != nil {
				t.Fatal(err)
			}
			var expectedValue any
			if err := json.Unmarshal(fixture.Computed, &expectedValue); err != nil {
				t.Fatal(err)
			}
			var actualValue any
			if err := json.Unmarshal(actualJSON, &actualValue); err != nil {
				t.Fatal(err)
			}
			if !reflect.DeepEqual(expectedValue, actualValue) {
				t.Fatalf("parity mismatch\nexpected: %s\nactual:   %s", fixture.Computed, actualJSON)
			}
		})
	}

	var expectedIDs []string
	for id := range seen {
		expectedIDs = append(expectedIDs, id)
	}
	sort.Strings(expectedIDs)
	if !reflect.DeepEqual(expectedIDs, SortedTestIDs()) {
		t.Fatalf("test coverage mismatch: fixtures=%v supported=%v", expectedIDs, SortedTestIDs())
	}
}

func TestRejectsMissingAndExtraAnswers(t *testing.T) {
	answers := map[string]float64{}
	for i := 1; i <= 9; i++ {
		answers["phq9-"+itoa(i)] = 0
	}
	answers["phq9-8"] = 2
	if _, err := Compute("phq9", answers); err != nil {
		t.Fatalf("valid answers rejected: %v", err)
	}

	missing := map[string]float64{}
	for i := 1; i <= 8; i++ {
		missing["phq9-"+itoa(i)] = 0
	}
	if _, err := Compute("phq9", missing); err == nil {
		t.Fatal("missing answers accepted")
	}

	extra := map[string]float64{}
	for i := 1; i <= 9; i++ {
		extra["phq9-"+itoa(i)] = 0
	}
	extra["phq9-10"] = 0
	if _, err := Compute("phq9", extra); err == nil {
		t.Fatal("extra answer accepted")
	}

	invalid := map[string]float64{}
	for i := 1; i <= 9; i++ {
		invalid["phq9-"+itoa(i)] = 0
	}
	invalid["phq9-9"] = 9
	if _, err := Compute("phq9", invalid); err == nil {
		t.Fatal("out-of-range answer accepted")
	}
}

func TestPHQ9SafetyUrgency(t *testing.T) {
	answers := map[string]float64{}
	for i := 1; i <= 9; i++ {
		answers["phq9-"+itoa(i)] = 0
	}
	answers["phq9-9"] = 1
	result, err := Compute("phq9", answers)
	if err != nil {
		t.Fatal(err)
	}
	if result.Safety == nil || result.Safety.Level != "caution" {
		t.Fatalf("expected caution safety, got %#v", result.Safety)
	}
	answers["phq9-9"] = 3
	result, err = Compute("phq9", answers)
	if err != nil {
		t.Fatal(err)
	}
	if result.Safety == nil || result.Safety.Level != "urgent" {
		t.Fatalf("expected urgent safety, got %#v", result.Safety)
	}
}
