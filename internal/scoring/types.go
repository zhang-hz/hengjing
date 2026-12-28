package scoring

type Band struct {
	Min   int    `json:"min"`
	Max   int    `json:"max"`
	Label string `json:"label"`
	Tone  string `json:"tone"`
}

type ClusterScore struct {
	Key   string `json:"key"`
	Label string `json:"label"`
	Score int    `json:"score"`
	Max   int    `json:"max"`
}

type ConditionCheck struct {
	Label  string `json:"label"`
	Met    bool   `json:"met"`
	Detail string `json:"detail"`
}

type SafetyAlert struct {
	Level   string `json:"level"`
	Title   string `json:"title"`
	Message string `json:"message"`
}

type SubscaleScore struct {
	Key      string  `json:"key"`
	Label    string  `json:"label"`
	Score    float64 `json:"score"`
	Max      int     `json:"max"`
	Cutoff   *int    `json:"cutoff,omitempty"`
	Positive *bool   `json:"positive,omitempty"`
	Tone     string  `json:"tone,omitempty"`
}

type ValidityScore struct {
	Key     string `json:"key"`
	Label   string `json:"label"`
	Score   int    `json:"score"`
	Max     int    `json:"max"`
	Note    string `json:"note"`
	Flagged bool   `json:"flagged"`
}

type Result struct {
	Score       float64          `json:"score"`
	Max         int              `json:"max"`
	Band        Band             `json:"band"`
	Positive    bool             `json:"positive"`
	Cutoff      int              `json:"cutoff"`
	Verdict     string           `json:"verdict"`
	Counted     string           `json:"counted"`
	Clusters    []ClusterScore   `json:"clusters,omitempty"`
	Conditions  []ConditionCheck `json:"conditions,omitempty"`
	Safety      *SafetyAlert     `json:"safety,omitempty"`
	ActionLevel string           `json:"actionLevel"`
	Subscales   []SubscaleScore  `json:"subscales,omitempty"`
	Facets      []SubscaleScore  `json:"facets,omitempty"`
	Validity    []ValidityScore  `json:"validity,omitempty"`
}
