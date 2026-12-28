import type { Assessment, ComputedResult, Tone } from '../types';

const TONE: Record<Tone, { color: string; text: string; ring: string }> = {
  sage: { color: '#AFC7B7', text: '#3E6A58', ring: '#DCE8DD' },
  amber: { color: '#E4BE80', text: '#8B5D1E', ring: '#F2E3C6' },
  copper: { color: '#DF9F87', text: '#9C4229', ring: '#F0D4CA' },
  red: { color: '#D8988E', text: '#8F2D22', ring: '#EFD0C9' },
  neutral: { color: '#C9C4B8', text: '#56655F', ring: '#E5E1D7' },
};

export function ScoreBar({
  assessment,
  result,
}: {
  assessment: Assessment;
  result: ComputedResult;
}) {
  const denominator = assessment.maxScore + 1;
  const segments = assessment.bands.map((band) => ({
    ...band,
    units: band.max - band.min + 1,
  }));
  const marker = ((result.score + 0.5) / denominator) * 100;
  const gridTemplateColumns = segments.map((segment) => `${segment.units}fr`).join(' ');

  return (
    <div aria-hidden="true" className="w-full">
      <div className="relative pt-5">
        <div className="flex h-2.5 w-full gap-[3px] overflow-hidden rounded-full">
          {segments.map((segment) => (
            <span
              className="block h-full rounded-full"
              key={`${segment.min}-${segment.max}`}
              style={{
                backgroundColor: TONE[segment.tone].color,
                flex: segment.units,
              }}
            />
          ))}
        </div>
        <span
          className="absolute bottom-0 top-0 w-[2px] -translate-x-1/2 rounded-full bg-ink"
          style={{ left: `${marker}%` }}
        >
          <span
            className="absolute -top-0.5 left-1/2 block size-[11px] -translate-x-1/2 rounded-full border-2 border-cream bg-ink shadow-sm"
            style={{ boxShadow: `0 0 0 3px ${TONE[result.band.tone].ring}` }}
          />
        </span>
      </div>
        <div className="mt-2.5 grid text-[10px] leading-4 text-ink-soft" style={{ gridTemplateColumns }}>
        {segments.map((segment) => (
          <span
            className={`px-0.5 text-center ${result.band.label === segment.label ? 'font-semibold text-ink' : ''}`}
            key={`${segment.min}-${segment.max}-label`}
          >
            {segment.label}
          </span>
        ))}
      </div>
    </div>
  );
}
