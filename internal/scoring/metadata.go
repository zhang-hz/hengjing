package scoring

type assessmentMeta struct {
	ID     string
	Kind   string
	Max    int
	Cutoff int
	Bands  []Band
	Items  []string
}

func numbered(prefix string, count int) []string {
	items := make([]string, 0, count)
	for i := 1; i <= count; i++ {
		items = append(items, prefix+itoa(i))
	}
	return items
}

func itoa(value int) string {
	if value == 0 {
		return "0"
	}
	var digits [20]byte
	position := len(digits)
	negative := value < 0
	if negative {
		value = -value
	}
	for value > 0 {
		position--
		digits[position] = byte('0' + value%10)
		value /= 10
	}
	if negative {
		position--
		digits[position] = '-'
	}
	return string(digits[position:])
}

var assessments = map[string]assessmentMeta{
	"pdq4": {
		ID: "pdq4", Kind: "pdq4", Max: 93, Cutoff: 30,
		Items: numbered("pdq4-", 125),
		Bands: []Band{
			{Min: 0, Max: 19, Label: "总体分数较低", Tone: "sage"},
			{Min: 20, Max: 29, Label: "总体分数处于中间范围", Tone: "amber"},
			{Min: 30, Max: 93, Label: "总体分数较高", Tone: "copper"},
		},
	},
	"pid5sf": {
		ID: "pid5sf", Kind: "pid5sf", Max: 3, Cutoff: 0,
		Items: numbered("pid5-", 100),
		Bands: []Band{{Min: 0, Max: 3, Label: "维度剖面", Tone: "neutral"}},
	},
	"asrs18": {
		ID: "asrs18", Kind: "asrs18", Max: 6, Cutoff: 4,
		Items: numbered("asrs18-", 18),
		Bands: []Band{
			{Min: 0, Max: 3, Label: "6 项筛查低于界值", Tone: "sage"},
			{Min: 4, Max: 6, Label: "6 项筛查达到界值", Tone: "copper"},
		},
	},
	"scl90": {
		ID: "scl90", Kind: "scl90", Max: 450, Cutoff: 160,
		Items: numbered("scl90-", 90),
		Bands: []Band{
			{Min: 0, Max: 160, Label: "总分未超过 160", Tone: "sage"},
			{Min: 161, Max: 450, Label: "总分超过 160", Tone: "copper"},
		},
	},
	"hcl32": {
		ID: "hcl32", Kind: "hcl32", Max: 32, Cutoff: 14,
		Items: numbered("hcl32-", 32),
		Bands: []Band{
			{Min: 0, Max: 13, Label: "低于常用筛查界值", Tone: "sage"},
			{Min: 14, Max: 32, Label: "达到常用筛查界值", Tone: "copper"},
		},
	},
	"psqi": {
		ID: "psqi", Kind: "psqi", Max: 21, Cutoff: 5,
		Items: []string{
			"psqi-1", "psqi-2", "psqi-3", "psqi-4",
			"psqi-5a", "psqi-5b", "psqi-5c", "psqi-5d", "psqi-5e",
			"psqi-5f", "psqi-5g", "psqi-5h", "psqi-5i", "psqi-5j",
			"psqi-6", "psqi-7", "psqi-8", "psqi-9", "psqi-10",
		},
		Bands: []Band{
			{Min: 0, Max: 5, Label: "睡眠质量较好", Tone: "sage"},
			{Min: 6, Max: 21, Label: "睡眠质量差", Tone: "copper"},
		},
	},
	"npd": {
		ID: "npd", Kind: "npd", Max: 9, Cutoff: 5,
		Items: numbered("npd-", 9),
		Bands: []Band{
			{Min: 0, Max: 3, Label: "低于筛查界值", Tone: "sage"},
			{Min: 4, Max: 4, Label: "接近筛查界值", Tone: "amber"},
			{Min: 5, Max: 9, Label: "达到筛查界值", Tone: "copper"},
		},
	},
	"phq9": {
		ID: "phq9", Kind: "phq9", Max: 27, Cutoff: 10,
		Items: numbered("phq9-", 9),
		Bands: []Band{
			{Min: 0, Max: 4, Label: "无 / 极轻", Tone: "sage"},
			{Min: 5, Max: 9, Label: "轻度", Tone: "amber"},
			{Min: 10, Max: 14, Label: "中度", Tone: "amber"},
			{Min: 15, Max: 19, Label: "中重度", Tone: "copper"},
			{Min: 20, Max: 27, Label: "重度", Tone: "red"},
		},
	},
	"gad7": {
		ID: "gad7", Kind: "gad7", Max: 21, Cutoff: 10,
		Items: numbered("gad7-", 7),
		Bands: []Band{
			{Min: 0, Max: 4, Label: "无 / 极轻", Tone: "sage"},
			{Min: 5, Max: 9, Label: "轻度", Tone: "amber"},
			{Min: 10, Max: 14, Label: "中度", Tone: "amber"},
			{Min: 15, Max: 21, Label: "重度", Tone: "red"},
		},
	},
	"pcl5": {
		ID: "pcl5", Kind: "pcl5", Max: 80, Cutoff: 33,
		Items: numbered("pcl5-", 20),
		Bands: []Band{
			{Min: 0, Max: 32, Label: "低于筛查界值", Tone: "sage"},
			{Min: 33, Max: 80, Label: "达到筛查界值", Tone: "copper"},
		},
	},
	"asrs": {
		ID: "asrs", Kind: "asrs", Max: 6, Cutoff: 4,
		Items: numbered("asrs-", 6),
		Bands: []Band{
			{Min: 0, Max: 3, Label: "低于筛查界值", Tone: "sage"},
			{Min: 4, Max: 6, Label: "达到筛查界值", Tone: "copper"},
		},
	},
	"mdq": {
		ID: "mdq", Kind: "mdq", Max: 13, Cutoff: 7,
		Items: numbered("mdq-", 15),
		Bands: []Band{
			{Min: 0, Max: 6, Label: "症状 < 7 项", Tone: "sage"},
			{Min: 7, Max: 13, Label: "症状 ≥ 7 项", Tone: "copper"},
		},
	},
}

func bandFor(meta assessmentMeta, score float64) Band {
	for _, band := range meta.Bands {
		if score >= float64(band.Min) && score <= float64(band.Max) {
			return band
		}
	}
	return meta.Bands[len(meta.Bands)-1]
}
