package scoring

import (
	"errors"
	"fmt"
	"math"
	"sort"
)

func round2(value float64) float64 {
	return math.Round(value*100) / 100
}

func intPtr(value int) *int {
	return &value
}

func boolPtr(value bool) *bool {
	return &value
}

func (meta assessmentMeta) requireItems(answers map[string]float64) error {
	if len(answers) != len(meta.Items) {
		return fmt.Errorf("expected exactly %d answers", len(meta.Items))
	}
	required := make(map[string]struct{}, len(meta.Items))
	for _, id := range meta.Items {
		required[id] = struct{}{}
		if _, ok := answers[id]; !ok {
			return fmt.Errorf("missing answer for %s", id)
		}
	}
	for id, value := range answers {
		if _, ok := required[id]; !ok {
			return fmt.Errorf("unexpected answer for %s", id)
		}
		if math.IsNaN(value) || math.IsInf(value, 0) {
			return fmt.Errorf("answer for %s is not finite", id)
		}
	}
	return validateRanges(meta.ID, answers)
}

func validateRanges(testID string, answers map[string]float64) error {
	switch testID {
	case "pdq4", "npd":
		for _, value := range answers {
			if value != 0 && value != 1 {
				return errors.New("answers must be 0 or 1")
			}
		}
	case "phq9", "gad7", "pid5sf", "psqi":
		for id, value := range answers {
			switch {
			case testID == "phq9" || testID == "gad7":
				if value < 0 || value > 3 {
					return fmt.Errorf("%s must be between 0 and 3", id)
				}
			case testID == "pid5sf":
				if value < 0 || value > 3 {
					return fmt.Errorf("%s must be between 0 and 3", id)
				}
			case testID == "psqi":
				if err := validatePSQIValue(id, value); err != nil {
					return err
				}
			}
		}
	case "pcl5":
		for _, value := range answers {
			if value < 0 || value > 4 {
				return errors.New("answers must be between 0 and 4")
			}
		}
	case "asrs":
		for _, value := range answers {
			if value < 0 || value > 4 {
				return errors.New("answers must be between 0 and 4")
			}
		}
	case "asrs18":
		for _, value := range answers {
			if value < 0 || value > 4 {
				return errors.New("answers must be between 0 and 4")
			}
		}
	case "hcl32":
		notApplicable := map[string]bool{
			"hcl32-7": true, "hcl32-29": true, "hcl32-30": true, "hcl32-31": true, "hcl32-32": true,
		}
		for id, value := range answers {
			if notApplicable[id] {
				if value != -1 && value != 0 && value != 1 {
					return fmt.Errorf("%s must be -1, 0, or 1", id)
				}
			} else if value != 0 && value != 1 {
				return fmt.Errorf("%s must be 0 or 1", id)
			}
		}
	case "mdq":
		for id, value := range answers {
			if id == "mdq-15" {
				if value < 0 || value > 3 {
					return errors.New("mdq-15 must be between 0 and 3")
				}
			} else if value != 0 && value != 1 {
				return fmt.Errorf("%s must be 0 or 1", id)
			}
		}
	case "scl90":
		for _, value := range answers {
			if value < 1 || value > 5 {
				return errors.New("answers must be between 1 and 5")
			}
		}
	default:
		return errors.New("unsupported assessment")
	}
	return nil
}

func validatePSQIValue(id string, value float64) error {
	switch id {
	case "psqi-1", "psqi-3":
		if value < 0 || value > 1439 || value != math.Trunc(value) {
			return fmt.Errorf("%s must be a clock minute between 0 and 1439", id)
		}
	case "psqi-2":
		if value < 0 || value > 720 {
			return fmt.Errorf("%s must be between 0 and 720", id)
		}
	case "psqi-4":
		if value < 0 || value > 24 {
			return fmt.Errorf("%s must be between 0 and 24", id)
		}
	default:
		if value < 0 || value > 3 {
			return fmt.Errorf("%s must be between 0 and 3", id)
		}
	}
	return nil
}

func sumItems(prefix string, count int, answers map[string]float64) int {
	total := 0
	for i := 1; i <= count; i++ {
		total += int(answers[prefix+itoa(i)])
	}
	return total
}

func safetyForPHQ9(answers map[string]float64) *SafetyAlert {
	value := answers["phq9-9"]
	if value <= 0 {
		return nil
	}
	frequency := "几乎每天"
	if value == 1 {
		frequency = "好几天"
	} else if value == 2 {
		frequency = "超过一半的时间"
	}
	if value >= 2 {
		return &SafetyAlert{
			Level: "urgent",
			Title: "请优先保证自己的安全",
			Message: fmt.Sprintf(
				"你在第 9 题报告了“%s”出现不如死掉或伤害自己的念头。请不要等待测评结果，也不要独自处理。立即联系可信任的人陪伴，拨打 120 / 110 或前往最近医院急诊；也可以拨打全国心理援助热线 12356。",
				frequency,
			),
		}
	}
	return &SafetyAlert{
		Level:   "caution",
		Title:   "你在第 9 题报告了自伤或死亡相关念头",
		Message: "这值得认真对待，不论总分高低。请不要独自承受：尽快告诉一个你信任的人，并联系专业人员。若你此刻有立即伤害自己的冲动，请直接拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。",
	}
}

func safetyForPID5SF(answers map[string]float64) *SafetyAlert {
	value := answers["pid5-26"]
	if value < 2 {
		return nil
	}
	if value >= 3 {
		return &SafetyAlert{
			Level:   "urgent",
			Title:   "请优先保证自己的安全",
			Message: "你在 PID-5-SF 第 26 题报告了“如果我死了，世界会更好”这类想法，而且认为它相当符合自己。请不要等待测评结果，也不要独自处理。立即联系可信任的人陪伴；若你此刻有伤害自己的冲动，请直接拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。",
		}
	}
	return &SafetyAlert{
		Level:   "caution",
		Title:   "你报告了与死亡相关的想法",
		Message: "你在 PID-5-SF 第 26 题报告了“如果我死了，世界会更好”这类想法。它值得认真对待，不论你在其他条目上得分如何。请不要独自承受：尽快告诉一个你信任的人，并联系专业人员。若你此刻有立即伤害自己的冲动，请拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。",
	}
}

func safetyForPDQ4(answers map[string]float64) *SafetyAlert {
	if answers["pdq4-45"] != 1 {
		return nil
	}
	return &SafetyAlert{
		Level:   "caution",
		Title:   "你报告了曾经的自伤或自杀尝试",
		Message: "你在 PDQ-4+ 第 45 题回答“是”。这值得认真对待，不论它发生在多久以前。请告诉一个你信任的人，并考虑尽快与精神科或临床心理专业人员讨论。若你目前仍有伤害自己的冲动，请立即拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。",
	}
}

func safetyForSCL90(answers map[string]float64) *SafetyAlert {
	value := answers["scl90-15"]
	if value < 2 {
		return nil
	}
	level := "caution"
	if value >= 4 {
		level = "urgent"
	}
	return &SafetyAlert{
		Level:   level,
		Title:   "你报告了与结束生命相关的想法",
		Message: "你在 SCL-90 第 15 题“想结束自己的生命”上选择了有困扰的选项。请不要等待测评结果；尽快联系一个你信任的人或专业人员。若你此刻有伤害自己的冲动，请直接拨打 120 / 110，或前往最近医院急诊。全国心理援助热线：12356。",
	}
}

func pdqAnswer(answers map[string]float64, item int) int {
	if answers["pdq4-"+itoa(item)] == 1 {
		return 1
	}
	return 0
}

func pdqGroupScore(answers map[string]float64, start, end, threshold int) int {
	count := 0
	for item := start; item <= end; item++ {
		count += pdqAnswer(answers, item)
	}
	if count >= threshold {
		return 1
	}
	return 0
}

func pdqItemScore(answers map[string]float64, item int) int {
	if item == 106 {
		return pdqGroupScore(answers, 106, 110, 2)
	}
	if item == 107 {
		return pdqGroupScore(answers, 111, 125, 3)
	}
	return pdqAnswer(answers, item)
}

func asrs18Item(answers map[string]float64, item int) int {
	return int(answers["asrs18-"+itoa(item)])
}

func asrs18Subscale(answers map[string]float64, start, end int) int {
	total := 0
	for item := start; item <= end; item++ {
		total += asrs18Item(answers, item)
	}
	return total
}

// Compute validates the answer set and returns the same scoring shape as the
// browser implementation. It is pure and never writes request data anywhere.
func Compute(testID string, answers map[string]float64) (Result, error) {
	meta, ok := assessments[testID]
	if !ok {
		return Result{}, errors.New("unknown assessment")
	}
	if err := meta.requireItems(answers); err != nil {
		return Result{}, err
	}

	base := Result{
		Max:    meta.Max,
		Cutoff: meta.Cutoff,
		Band:   bandFor(meta, 0),
	}

	switch meta.Kind {
	case "pdq4":
		return computePDQ4(meta, answers, base), nil
	case "pid5sf":
		return computePID5SF(meta, answers, base), nil
	case "asrs18":
		return computeASRS18(meta, answers, base), nil
	case "scl90":
		return computeSCL90(meta, answers, base), nil
	case "hcl32":
		return computeHCL32(meta, answers, base), nil
	case "psqi":
		return computePSQI(meta, answers, base), nil
	case "npd":
		return computeNPD(meta, answers, base), nil
	case "phq9":
		return computePHQ9(meta, answers, base), nil
	case "gad7":
		return computeGAD7(meta, answers, base), nil
	case "pcl5":
		return computePCL5(meta, answers, base), nil
	case "asrs":
		return computeASRS6(meta, answers, base), nil
	case "mdq":
		return computeMDQ(meta, answers, base), nil
	default:
		return Result{}, errors.New("unsupported assessment")
	}
}

func computePDQ4(meta assessmentMeta, answers map[string]float64, base Result) Result {
	subscales := make([]SubscaleScore, 0, len(pdqScales))
	for _, scale := range pdqScales {
		score := 0
		for _, item := range scale.Items {
			score += pdqItemScore(answers, item)
		}
		positive := score >= scale.Cutoff
		tone := "sage"
		if positive {
			tone = "red"
		} else if score == scale.Cutoff-1 {
			tone = "amber"
		}
		subscales = append(subscales, SubscaleScore{
			Key: scale.Key, Label: scale.Label, Score: float64(score), Max: len(scale.Items),
			Cutoff: intPtr(scale.Cutoff), Positive: boolPtr(positive), Tone: tone,
		})
	}

	scored := make(map[int]struct{})
	for _, scale := range pdqScales {
		for _, item := range scale.Items {
			scored[item] = struct{}{}
		}
	}
	total := 0
	for item := range scored {
		total += pdqItemScore(answers, item)
	}
	tooGood := 0
	if answers["pdq4-12"] == 0 {
		tooGood++
	}
	if answers["pdq4-25"] == 0 {
		tooGood++
	}
	if answers["pdq4-38"] == 0 {
		tooGood++
	}
	if answers["pdq4-51"] == 1 {
		tooGood++
	}
	suspect := 0
	if answers["pdq4-64"] == 1 {
		suspect++
	}
	if answers["pdq4-76"] == 1 {
		suspect++
	}
	validity := []ValidityScore{
		{
			Key: "tooGood", Label: "过度良好作答", Score: tooGood, Max: 4,
			Note: "4 个效度条目中，落在过度良好方向的个数。", Flagged: tooGood >= 3,
		},
		{
			Key: "suspect", Label: "可疑作答", Score: suspect, Max: 2,
			Note: "2 个可疑作答条目中回答“是”的个数。", Flagged: suspect >= 1,
		},
	}
	validityFlagged := validity[0].Flagged || validity[1].Flagged
	positiveCount := 0
	for _, subscale := range subscales {
		if subscale.Positive != nil && *subscale.Positive {
			positiveCount++
		}
	}
	positive := positiveCount > 0
	safety := safetyForPDQ4(answers)
	verdict := "没有分量表达到筛查界值"
	if positive {
		verdict = fmt.Sprintf("%d 个分量表达到筛查界值", positiveCount)
	}
	if validityFlagged {
		verdict += "；效度提示需核对"
	}
	action := "routine"
	if positive || safety != nil {
		action = "evaluate"
	} else if validityFlagged || total >= 20 {
		action = "discuss"
	}
	base.Score = float64(total)
	base.Band = bandFor(meta, float64(total))
	base.Positive = positive
	base.Verdict = verdict
	base.Counted = "12 个分量表共 93 个计分单元。第 60 题在分裂样与分裂型中共享，总分只计一次；第 106、107 题按成组子题折算。"
	base.Subscales = subscales
	base.Validity = validity
	base.Safety = safety
	base.ActionLevel = action
	return base
}

func computePID5SF(meta assessmentMeta, answers map[string]float64, base Result) Result {
	facetScores := make([]SubscaleScore, 0, len(pidFacets))
	facetByKey := make(map[string]float64, len(pidFacets))
	for _, facet := range pidFacets {
		total := 0
		for _, item := range facet.Items {
			total += int(answers["pid5-"+itoa(item)])
		}
		score := round2(float64(total) / float64(len(facet.Items)))
		facetByKey[facet.Key] = score
		facetScores = append(facetScores, SubscaleScore{
			Key: facet.Key, Label: facet.Label, Score: score, Max: 3, Tone: "neutral",
		})
	}
	domains := make([]SubscaleScore, 0, len(pidDomains))
	for _, domain := range pidDomains {
		total := 0.0
		for _, key := range domain.Facets {
			total += facetByKey[key]
		}
		score := round2(total / float64(len(domain.Facets)))
		domains = append(domains, SubscaleScore{
			Key: domain.Key, Label: domain.Label, Score: score, Max: 3, Tone: "neutral",
		})
	}
	overallTotal := 0.0
	for _, facet := range facetScores {
		overallTotal += facet.Score
	}
	overall := round2(overallTotal / float64(len(facetScores)))
	safety := safetyForPID5SF(answers)
	action := "routine"
	if safety != nil {
		if safety.Level == "urgent" {
			action = "urgent"
		} else {
			action = "evaluate"
		}
	}
	base.Score = overall
	base.Band = bandFor(meta, overall)
	base.Positive = false
	base.Verdict = "25 个具体特质与 5 个领域的维度剖面"
	base.Counted = "100 个条目按 25 个 facet 取均分（每个 facet 4 题，均分 0–3）；5 个 domain 取各自 3 个核心 facet 的均分。其余 10 个 facet 单独报告，不并入 domain。"
	base.Subscales = domains
	base.Facets = facetScores
	base.Safety = safety
	base.ActionLevel = action
	return base
}

func computeASRS18(meta assessmentMeta, answers map[string]float64, base Result) Result {
	screenPositiveCount := 0
	for _, entry := range asrs18Screener {
		if asrs18Item(answers, entry.Item) >= entry.PositiveFrom {
			screenPositiveCount++
		}
	}
	inattention := asrs18Subscale(answers, 1, 9)
	hyperactive := asrs18Subscale(answers, 10, 18)
	tone := func(score int) string {
		if score >= 24 {
			return "copper"
		}
		if score >= 17 {
			return "amber"
		}
		return "sage"
	}
	subscales := []SubscaleScore{
		{
			Key: "inattention", Label: "A 部分：注意缺陷（9 项）", Score: float64(inattention), Max: 36,
			Cutoff: intPtr(17), Positive: boolPtr(inattention >= 17), Tone: tone(inattention),
		},
		{
			Key: "hyperactive", Label: "B 部分：多动/冲动（9 项）", Score: float64(hyperactive), Max: 36,
			Cutoff: intPtr(17), Positive: boolPtr(hyperactive >= 17), Tone: tone(hyperactive),
		},
	}
	screenPositive := screenPositiveCount >= 4
	highSymptom := inattention >= 24 || hyperactive >= 24
	mediumSymptom := inattention >= 17 || hyperactive >= 17
	verdict := "6 项筛查未达到界值"
	if screenPositive {
		verdict = "6 项筛查达到界值"
	} else if highSymptom {
		verdict += "；症状群分数较高"
	}
	action := "routine"
	if screenPositive || highSymptom {
		action = "evaluate"
	} else if mediumSymptom || screenPositiveCount == 3 {
		action = "discuss"
	}
	base.Score = float64(screenPositiveCount)
	base.Band = bandFor(meta, float64(screenPositiveCount))
	base.Positive = screenPositive
	base.Verdict = verdict
	base.Counted = "6 项快速筛查按各自阈值计数（≥4 为筛查阳性）；A 部分 9 项与 B 部分 9 项分别为 0–36 分。6 项筛查是 18 项中的一部分，不等同于 18 项症状清单的 A 部分。"
	base.Subscales = subscales
	base.ActionLevel = action
	return base
}

func computeSCL90(meta assessmentMeta, answers map[string]float64, base Result) Result {
	total := 0.0
	positiveItemCount := 0
	for i := 1; i <= 90; i++ {
		value := answers["scl90-"+itoa(i)]
		total += value
		if value >= 2 {
			positiveItemCount++
		}
	}
	subscales := make([]SubscaleScore, 0, len(sclFactors))
	for _, factor := range sclFactors {
		sum := 0.0
		for _, item := range factor.Items {
			sum += answers["scl90-"+itoa(item)]
		}
		mean := round2(sum / float64(len(factor.Items)))
		positive := mean > 2
		tone := "sage"
		if positive {
			tone = "copper"
		}
		subscales = append(subscales, SubscaleScore{
			Key: factor.Key, Label: factor.Label, Score: mean, Max: 5,
			Cutoff: intPtr(2), Positive: boolPtr(positive), Tone: tone,
		})
	}
	positiveFactorCount := 0
	for _, subscale := range subscales {
		if subscale.Positive != nil && *subscale.Positive {
			positiveFactorCount++
		}
	}
	conditions := []ConditionCheck{
		{Label: "总分超过 160 分", Met: total > 160, Detail: fmt.Sprintf("%d 分", int(total))},
		{Label: "阳性项目数超过 43 项", Met: positiveItemCount > 43, Detail: fmt.Sprintf("%d 项", positiveItemCount)},
		{Label: "任一因子均分超过 2 分", Met: positiveFactorCount > 0, Detail: "无"},
	}
	if positiveFactorCount > 0 {
		conditions[2].Detail = fmt.Sprintf("%d 个因子", positiveFactorCount)
	}
	positive := conditions[0].Met || conditions[1].Met || conditions[2].Met
	safety := safetyForSCL90(answers)
	action := "routine"
	if positive || safety != nil {
		action = "evaluate"
	}
	base.Score = total
	base.Band = bandFor(meta, total)
	base.Positive = positive
	base.Verdict = "未达到 SCL-90 常用筛查标准"
	if positive {
		base.Verdict = "达到 SCL-90 常用筛查标准"
	}
	base.Counted = "90 个条目按 1–5 分相加；阳性项目指单项分 ≥2；9 个因子分为对应条目均分。另有 7 个附加条目（睡眠、饮食等）计入总分，不进入 9 个因子。"
	base.Subscales = subscales
	base.Conditions = conditions
	base.Safety = safety
	base.ActionLevel = action
	return base
}

func computeHCL32(meta assessmentMeta, answers map[string]float64, base Result) Result {
	score := 0
	for i := 1; i <= 32; i++ {
		if answers["hcl32-"+itoa(i)] == 1 {
			score++
		}
	}
	positive := score >= meta.Cutoff
	action := "routine"
	if positive {
		action = "evaluate"
	} else if score >= 12 {
		action = "discuss"
	}
	base.Score = float64(score)
	base.Band = bandFor(meta, float64(score))
	base.Positive = positive
	base.Verdict = "低于 HCL-32 常用筛查界值"
	if positive {
		base.Verdict = "达到 HCL-32 常用筛查界值"
	}
	base.Counted = "32 个条目中回答“是”的个数；“不适用”和“否”都不计分。常用筛查界值为 ≥14 项。"
	base.ActionLevel = action
	return base
}

func computePSQI(meta assessmentMeta, answers map[string]float64, base Result) Result {
	q1 := answers["psqi-1"]
	q2 := answers["psqi-2"]
	q3 := answers["psqi-3"]
	q4 := answers["psqi-4"]
	q6 := int(answers["psqi-6"])
	q7 := int(answers["psqi-7"])
	q8 := int(answers["psqi-8"])
	q9 := int(answers["psqi-9"])
	q5a := int(answers["psqi-5a"])
	q5bToJ := 0
	for _, suffix := range []string{"5b", "5c", "5d", "5e", "5f", "5g", "5h", "5i", "5j"} {
		q5bToJ += int(answers["psqi-"+suffix])
	}
	latencyRecoded := 0
	if q2 > 15 {
		latencyRecoded = 1
	}
	if q2 > 30 {
		latencyRecoded = 2
	}
	if q2 > 60 {
		latencyRecoded = 3
	}
	latencySum := latencyRecoded + q5a
	sleepLatency := 3
	if latencySum == 0 {
		sleepLatency = 0
	} else if latencySum <= 2 {
		sleepLatency = 1
	} else if latencySum <= 4 {
		sleepLatency = 2
	}
	sleepDuration := 3
	if q4 > 7 {
		sleepDuration = 0
	} else if q4 > 6 {
		sleepDuration = 1
	} else if q4 > 5 {
		sleepDuration = 2
	}
	minutesInBed := q3 - q1
	if minutesInBed <= 0 {
		minutesInBed += 1440
	}
	efficiencyValue := 0.0
	if minutesInBed > 0 {
		efficiencyValue = (q4 / (minutesInBed / 60)) * 100
	}
	sleepEfficiency := 3
	if efficiencyValue >= 85 {
		sleepEfficiency = 0
	} else if efficiencyValue >= 75 {
		sleepEfficiency = 1
	} else if efficiencyValue >= 65 {
		sleepEfficiency = 2
	}
	sleepDisturbance := 3
	if q5bToJ == 0 {
		sleepDisturbance = 0
	} else if q5bToJ <= 9 {
		sleepDisturbance = 1
	} else if q5bToJ <= 18 {
		sleepDisturbance = 2
	}
	daytimeSum := q8 + q9
	daytimeDysfunction := 3
	if daytimeSum == 0 {
		daytimeDysfunction = 0
	} else if daytimeSum <= 2 {
		daytimeDysfunction = 1
	} else if daytimeSum <= 4 {
		daytimeDysfunction = 2
	}
	componentScores := map[string]int{
		"sleepQuality":       q6,
		"sleepLatency":       sleepLatency,
		"sleepDuration":      sleepDuration,
		"sleepEfficiency":    sleepEfficiency,
		"sleepDisturbance":   sleepDisturbance,
		"sleepMedication":    q7,
		"daytimeDysfunction": daytimeDysfunction,
	}
	total := 0
	for _, value := range componentScores {
		total += value
	}
	subscales := make([]SubscaleScore, 0, len(psqiComponents))
	for _, component := range psqiComponents {
		subscales = append(subscales, SubscaleScore{
			Key: component.Key, Label: component.Label, Score: float64(componentScores[component.Key]),
			Max: 3, Tone: "neutral",
		})
	}
	positive := total > meta.Cutoff
	action := "routine"
	if positive {
		action = "discuss"
	}
	base.Score = float64(total)
	base.Band = bandFor(meta, float64(total))
	base.Positive = positive
	base.Verdict = "PSQI 总分处于较好范围"
	if positive {
		base.Verdict = "PSQI 总分提示睡眠质量差"
	}
	base.Counted = "7 个成分各 0–3 分，相加为 0–21 分；总分 >5 提示睡眠质量差。第 10 题（同床/同室情况）不计分。"
	base.Subscales = subscales
	base.ActionLevel = action
	return base
}

func computeNPD(meta assessmentMeta, answers map[string]float64, base Result) Result {
	score := sumItems("npd-", 9, answers)
	positive := score >= meta.Cutoff
	verdict := "未达 NPD 筛查界值"
	if positive {
		verdict = "达到 NPD 筛查界值"
	} else if score == meta.Cutoff-1 {
		verdict = "接近 NPD 筛查界值"
	}
	action := "routine"
	if positive {
		action = "evaluate"
	} else if score == meta.Cutoff-1 {
		action = "discuss"
	}
	base.Score = float64(score)
	base.Band = bandFor(meta, float64(score))
	base.Positive = positive
	base.Verdict = verdict
	base.Counted = "9 个条目中回答“是”的个数；每个“是”记 1 分。"
	base.ActionLevel = action
	return base
}

func computePHQ9(meta assessmentMeta, answers map[string]float64, base Result) Result {
	score := sumItems("phq9-", 9, answers)
	band := bandFor(meta, float64(score))
	safety := safetyForPHQ9(answers)
	action := "routine"
	if score >= 5 {
		action = "discuss"
	}
	if score >= 10 {
		action = "evaluate"
	}
	if score >= 20 {
		action = "evaluate"
	}
	if safety != nil {
		if safety.Level == "urgent" {
			action = "urgent"
		} else if action == "routine" {
			action = "evaluate"
		}
	}
	base.Score = float64(score)
	base.Band = band
	base.Positive = score >= meta.Cutoff
	base.Verdict = band.Label + "抑郁症状范围"
	base.Counted = "9 个条目的 0–3 分相加，总分 0–27 分。"
	base.Safety = safety
	base.ActionLevel = action
	return base
}

func computeGAD7(meta assessmentMeta, answers map[string]float64, base Result) Result {
	score := sumItems("gad7-", 7, answers)
	band := bandFor(meta, float64(score))
	action := "routine"
	if score >= 5 {
		action = "discuss"
	}
	if score >= 10 {
		action = "evaluate"
	}
	base.Score = float64(score)
	base.Band = band
	base.Positive = score >= meta.Cutoff
	base.Verdict = band.Label + "焦虑症状范围"
	base.Counted = "7 个条目的 0–3 分相加，总分 0–21 分。"
	base.ActionLevel = action
	return base
}

func computePCL5(meta assessmentMeta, answers map[string]float64, base Result) Result {
	score := sumItems("pcl5-", 20, answers)
	band := bandFor(meta, float64(score))
	clusters := []ClusterScore{
		{Key: "B", Label: "侵入性症状", Score: sumItems("pcl5-", 5, answers), Max: 20},
		{Key: "C", Label: "回避性症状", Score: int(answers["pcl5-6"] + answers["pcl5-7"]), Max: 8},
		{
			Key: "D", Label: "认知与情绪负性改变", Max: 28,
			Score: int(answers["pcl5-8"] + answers["pcl5-9"] + answers["pcl5-10"] + answers["pcl5-11"] +
				answers["pcl5-12"] + answers["pcl5-13"] + answers["pcl5-14"]),
		},
		{
			Key: "E", Label: "警觉性增高", Max: 24,
			Score: int(answers["pcl5-15"] + answers["pcl5-16"] + answers["pcl5-17"] + answers["pcl5-18"] +
				answers["pcl5-19"] + answers["pcl5-20"]),
		},
	}
	positive := score >= meta.Cutoff
	verdict := "低于 PTSD 症状筛查界值"
	action := "routine"
	if score >= 20 {
		action = "discuss"
	}
	if positive {
		verdict = "达到 PTSD 症状筛查界值"
		action = "evaluate"
	}
	base.Score = float64(score)
	base.Band = band
	base.Positive = positive
	base.Verdict = verdict
	base.Counted = "20 个条目的 0–4 分相加，总分 0–80 分。"
	base.Clusters = clusters
	base.ActionLevel = action
	return base
}

func computeASRS6(meta assessmentMeta, answers map[string]float64, base Result) Result {
	score := 0
	for i := 1; i <= 6; i++ {
		threshold := 2.0
		if i >= 4 {
			threshold = 3.0
		}
		if answers["asrs-"+itoa(i)] >= threshold {
			score++
		}
	}
	positive := score >= meta.Cutoff
	verdict := "低于 ADHD 筛查界值"
	action := "routine"
	if score == 3 {
		action = "discuss"
	}
	if positive {
		verdict = "达到 ADHD 筛查界值"
		action = "evaluate"
	}
	base.Score = float64(score)
	base.Band = bandFor(meta, float64(score))
	base.Positive = positive
	base.Verdict = verdict
	base.Counted = "6 个条目中落入各自筛查阳性区间的条目数；阳性条目 ≥4 为筛查阳性。"
	base.ActionLevel = action
	return base
}

func computeMDQ(meta assessmentMeta, answers map[string]float64, base Result) Result {
	symptoms := 0
	for i := 1; i <= 13; i++ {
		if answers["mdq-"+itoa(i)] == 1 {
			symptoms++
		}
	}
	concurrent := answers["mdq-14"] == 1
	impairmentValue := int(answers["mdq-15"])
	impairmentLabel, ok := mdqImpairmentLabels[impairmentValue]
	if !ok {
		impairmentLabel = "未知"
	}
	positive := symptoms >= meta.Cutoff && concurrent && impairmentValue >= 2
	verdict := "未达到 MDQ 筛查标准"
	if positive {
		verdict = "符合 MDQ 筛查阳性标准"
	} else if symptoms >= meta.Cutoff && !concurrent {
		verdict = "症状条目达到 7 项，但未同时期发生"
	} else if symptoms >= meta.Cutoff && concurrent && impairmentValue < 2 {
		verdict = "症状条目达到 7 项，但功能损害未达中度"
	}
	concurrentDetail := "否"
	if concurrent {
		concurrentDetail = "是"
	}
	conditions := []ConditionCheck{
		{Label: "前 13 项中有 ≥7 项为“是”", Met: symptoms >= meta.Cutoff, Detail: fmt.Sprintf("%d / 13", symptoms)},
		{Label: "这些症状曾在同一时期发生", Met: concurrent, Detail: concurrentDetail},
		{Label: "造成中度或严重功能损害", Met: impairmentValue >= 2, Detail: impairmentLabel},
	}
	action := "routine"
	if symptoms >= meta.Cutoff {
		action = "discuss"
	}
	if positive {
		action = "evaluate"
	}
	base.Score = float64(symptoms)
	base.Band = bandFor(meta, float64(symptoms))
	base.Positive = positive
	base.Verdict = verdict
	base.Counted = "前 13 个症状条目中回答“是”的个数；同时期发生与功能损害单独判断。"
	base.Conditions = conditions
	base.ActionLevel = action
	return base
}

// SortedTestIDs is used by health/readiness diagnostics and tests.
func SortedTestIDs() []string {
	ids := make([]string, 0, len(assessments))
	for id := range assessments {
		ids = append(ids, id)
	}
	sort.Strings(ids)
	return ids
}
