package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

func newTestHandler() http.Handler {
	return New([]byte("<!doctype html><html><body>衡镜</body></html>"), BuildInfo{
		Version: "test", Commit: "abc123", BuildDate: "2026-01-01",
	})
}

func TestHealthAndIndex(t *testing.T) {
	handler := newTestHandler()

	request := httptest.NewRequest(http.MethodGet, "/api/healthz", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK {
		t.Fatalf("healthz: %d", response.Code)
	}
	if got := response.Header().Get("Content-Security-Policy"); got == "" {
		t.Fatal("missing CSP header")
	}
	if got := response.Header().Get("X-Content-Type-Options"); got != "nosniff" {
		t.Fatalf("nosniff: %s", got)
	}

	request = httptest.NewRequest(http.MethodGet, "/reports", nil)
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || !strings.Contains(response.Body.String(), "衡镜") {
		t.Fatalf("SPA fallback: %d %s", response.Code, response.Body.String())
	}
	if got := response.Header().Get("Content-Type"); !strings.HasPrefix(got, "text/html") {
		t.Fatalf("index content type: %s", got)
	}

	request = httptest.NewRequest(http.MethodGet, "/api/version", nil)
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	var version BuildInfo
	if err := json.Unmarshal(response.Body.Bytes(), &version); err != nil {
		t.Fatal(err)
	}
	if version.Version != "test" || version.Commit != "abc123" {
		t.Fatalf("version: %#v", version)
	}
}

func TestScoreEndpoint(t *testing.T) {
	handler := newTestHandler()
	answers := map[string]float64{}
	for i := 1; i <= 9; i++ {
		answers["phq9-"+strconv.Itoa(i)] = 0
	}
	answers["phq9-2"] = 3
	answers["phq9-3"] = 2

	body, err := json.Marshal(ScoreRequest{TestID: "phq9", Answers: answers})
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(http.MethodPost, "/api/score", strings.NewReader(string(body)))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK {
		t.Fatalf("score: %d %s", response.Code, response.Body.String())
	}
	var payload struct {
		Computed struct {
			Score float64 `json:"score"`
			Max   int     `json:"max"`
			Band  struct {
				Label string `json:"label"`
			} `json:"band"`
			Verdict string `json:"verdict"`
		} `json:"computed"`
		ScoredBy string `json:"scoredBy"`
	}
	if err := json.Unmarshal(response.Body.Bytes(), &payload); err != nil {
		t.Fatal(err)
	}
	if payload.ScoredBy != "server" || payload.Computed.Score != 5 || payload.Computed.Max != 27 {
		t.Fatalf("score payload: %#v", payload)
	}
	if payload.Computed.Band.Label != "轻度" || payload.Computed.Verdict != "轻度抑郁症状范围" {
		t.Fatalf("score interpretation: %#v", payload.Computed)
	}
}

func TestScoreRejectsBadRequests(t *testing.T) {
	handler := newTestHandler()

	cases := []struct {
		name        string
		contentType string
		body        string
		wantStatus  int
	}{
		{name: "wrong content type", contentType: "text/plain", body: `{}`, wantStatus: http.StatusUnsupportedMediaType},
		{name: "invalid json", contentType: "application/json", body: `{"testId":`, wantStatus: http.StatusBadRequest},
		{name: "unknown field", contentType: "application/json", body: `{"testId":"phq9","answers":{},"extra":1}`, wantStatus: http.StatusBadRequest},
		{name: "missing answers", contentType: "application/json", body: `{"testId":"phq9"}`, wantStatus: http.StatusBadRequest},
		{name: "unknown test", contentType: "application/json", body: `{"testId":"unknown","answers":{"x":1}}`, wantStatus: http.StatusBadRequest},
		{name: "too large", contentType: "application/json", body: `{"testId":"phq9","answers":{}}` + strings.Repeat(" ", maxScoreBodyBytes+10), wantStatus: http.StatusRequestEntityTooLarge},
	}
	for _, testCase := range cases {
		t.Run(testCase.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPost, "/api/score", strings.NewReader(testCase.body))
			request.Header.Set("Content-Type", testCase.contentType)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != testCase.wantStatus {
				t.Fatalf("status: got %d, want %d (%s)", response.Code, testCase.wantStatus, response.Body.String())
			}
		})
	}
}

func TestUnknownAPIRoute(t *testing.T) {
	handler := newTestHandler()
	request := httptest.NewRequest(http.MethodGet, "/api/nope", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNotFound {
		t.Fatalf("unknown api route: %d", response.Code)
	}
}
