package scoring

type pdqScale struct {
	Key    string
	Label  string
	Items  []int
	Cutoff int
}

var pdqScales = []pdqScale{
	{Key: "paranoid", Label: "偏执型", Items: []int{11, 24, 37, 50, 62, 85, 96}, Cutoff: 4},
	{Key: "schizoid", Label: "分裂样型", Items: []int{9, 22, 34, 47, 60, 71, 95}, Cutoff: 4},
	{Key: "schizotypal", Label: "分裂型", Items: []int{10, 23, 36, 48, 60, 61, 72, 74, 86}, Cutoff: 5},
	{Key: "antisocial", Label: "反社会型", Items: []int{8, 20, 33, 46, 59, 75, 94, 107}, Cutoff: 3},
	{Key: "borderline", Label: "边缘型", Items: []int{100, 101, 32, 45, 58, 69, 78, 93, 106}, Cutoff: 5},
	{Key: "histrionic", Label: "表演型", Items: []int{4, 17, 30, 43, 55, 102, 80, 90}, Cutoff: 5},
	{Key: "narcissistic", Label: "自恋型", Items: []int{5, 18, 31, 44, 57, 68, 73, 79, 92}, Cutoff: 5},
	{Key: "avoidant", Label: "回避型", Items: []int{98, 13, 26, 39, 52, 83, 87}, Cutoff: 4},
	{Key: "dependent", Label: "依赖型", Items: []int{2, 15, 27, 40, 53, 65, 82, 88}, Cutoff: 5},
	{Key: "ocpd", Label: "强迫型", Items: []int{99, 16, 29, 41, 54, 66, 81, 105}, Cutoff: 4},
	{Key: "passiveAggressive", Label: "被动攻击型", Items: []int{7, 21, 35, 49, 63, 77, 91}, Cutoff: 4},
	{Key: "depressive", Label: "抑郁型", Items: []int{14, 28, 42, 56, 70, 84, 97}, Cutoff: 5},
}

type pidFacet struct {
	Key   string
	Label string
	Items []int
}

type pidDomain struct {
	Key    string
	Label  string
	Facets []string
}

var pidFacets = []pidFacet{
	{Key: "anhedonia", Label: "快感缺失", Items: []int{9, 11, 43, 65}},
	{Key: "anxiousness", Label: "焦虑", Items: []int{24, 36, 48, 78}},
	{Key: "attentionSeeking", Label: "寻求注意", Items: []int{23, 77, 87, 97}},
	{Key: "callousness", Label: "冷酷", Items: []int{7, 62, 72, 82}},
	{Key: "deceitfulness", Label: "欺骗", Items: []int{18, 51, 95, 99}},
	{Key: "depressivity", Label: "抑郁", Items: []int{26, 60, 70, 74}},
	{Key: "distractibility", Label: "易分心", Items: []int{39, 49, 55, 91}},
	{Key: "eccentricity", Label: "古怪", Items: []int{10, 22, 61, 94}},
	{Key: "emotionalLability", Label: "情绪不稳", Items: []int{41, 53, 71, 81}},
	{Key: "grandiosity", Label: "夸大", Items: []int{14, 37, 85, 90}},
	{Key: "hostility", Label: "敌意", Items: []int{12, 31, 66, 75}},
	{Key: "impulsivity", Label: "冲动", Items: []int{2, 5, 6, 8}},
	{Key: "intimacyAvoidance", Label: "回避亲密", Items: []int{29, 40, 56, 93}},
	{Key: "irresponsibility", Label: "不负责任", Items: []int{47, 64, 68, 76}},
	{Key: "manipulativeness", Label: "操纵", Items: []int{35, 44, 69, 100}},
	{Key: "perceptualDysregulation", Label: "知觉失调", Items: []int{15, 63, 88, 98}},
	{Key: "perseveration", Label: "固着", Items: []int{19, 25, 32, 46}},
	{Key: "restrictedAffectivity", Label: "情感受限", Items: []int{28, 30, 73, 83}},
	{Key: "rigidPerfectionism", Label: "刻板完美主义", Items: []int{33, 42, 80, 89}},
	{Key: "riskTaking", Label: "冒险", Items: []int{13, 16, 21, 67}},
	{Key: "separationInsecurity", Label: "分离不安全感", Items: []int{17, 45, 58, 79}},
	{Key: "submissiveness", Label: "顺从", Items: []int{3, 4, 20, 92}},
	{Key: "suspiciousness", Label: "多疑", Items: []int{1, 38, 50, 86}},
	{Key: "unusualBeliefs", Label: "不寻常信念与体验", Items: []int{34, 54, 59, 96}},
	{Key: "withdrawal", Label: "社交退缩", Items: []int{27, 52, 57, 84}},
}

var pidDomains = []pidDomain{
	{Key: "negativeAffectivity", Label: "负性情感", Facets: []string{"anxiousness", "emotionalLability", "separationInsecurity"}},
	{Key: "detachment", Label: "疏离", Facets: []string{"anhedonia", "intimacyAvoidance", "withdrawal"}},
	{Key: "antagonism", Label: "对抗", Facets: []string{"deceitfulness", "grandiosity", "manipulativeness"}},
	{Key: "disinhibition", Label: "去抑制", Facets: []string{"distractibility", "impulsivity", "irresponsibility"}},
	{Key: "psychoticism", Label: "精神病性", Facets: []string{"eccentricity", "perceptualDysregulation", "unusualBeliefs"}},
}

type sclFactor struct {
	Key   string
	Label string
	Items []int
}

var sclFactors = []sclFactor{
	{Key: "somatization", Label: "躯体化", Items: []int{1, 4, 12, 27, 40, 42, 48, 49, 52, 53, 56, 58}},
	{Key: "obsessiveCompulsive", Label: "强迫症状", Items: []int{3, 9, 10, 28, 38, 45, 46, 51, 55, 65}},
	{Key: "interpersonalSensitivity", Label: "人际关系敏感", Items: []int{6, 21, 34, 36, 37, 41, 61, 69, 73}},
	{Key: "depression", Label: "抑郁", Items: []int{5, 14, 15, 20, 22, 26, 29, 30, 31, 32, 54, 71, 79}},
	{Key: "anxiety", Label: "焦虑", Items: []int{2, 17, 23, 33, 39, 57, 72, 78, 80, 86}},
	{Key: "hostility", Label: "敌对", Items: []int{11, 24, 63, 67, 74, 81}},
	{Key: "phobicAnxiety", Label: "恐怖", Items: []int{13, 25, 47, 50, 70, 75, 82}},
	{Key: "paranoidIdeation", Label: "偏执", Items: []int{8, 18, 43, 68, 76, 83}},
	{Key: "psychoticism", Label: "精神病性", Items: []int{7, 16, 35, 62, 77, 84, 85, 87, 88, 90}},
}

type psqiComponent struct {
	Key   string
	Label string
}

var psqiComponents = []psqiComponent{
	{Key: "sleepQuality", Label: "睡眠质量"},
	{Key: "sleepLatency", Label: "入睡时间"},
	{Key: "sleepDuration", Label: "睡眠时间"},
	{Key: "sleepEfficiency", Label: "睡眠效率"},
	{Key: "sleepDisturbance", Label: "睡眠障碍"},
	{Key: "sleepMedication", Label: "催眠药物"},
	{Key: "daytimeDysfunction", Label: "日间功能"},
}

type asrsScreenEntry struct {
	Item         int
	PositiveFrom int
}

var asrs18Screener = []asrsScreenEntry{
	{Item: 4, PositiveFrom: 2},
	{Item: 5, PositiveFrom: 2},
	{Item: 9, PositiveFrom: 2},
	{Item: 6, PositiveFrom: 3},
	{Item: 10, PositiveFrom: 3},
	{Item: 14, PositiveFrom: 3},
}

var mdqImpairmentLabels = map[int]string{
	0: "没有问题",
	1: "轻度",
	2: "中度",
	3: "严重问题",
}
