import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import RingGauge from '../../components/ui/RingGauge';
import { Card, PageHeader, Button, Badge, Why, Skeleton } from '../../components/ui/Primitives';

const BAND_TONE = { strong: 'teal', moderate: 'amber', emerging: 'clay', pending: 'neutral' };

export default function Results() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/candidates/${id}`).then(setData);
  }, [id]);

  if (!data) return <Skeleton className="h-80 w-full max-w-2xl" />;

  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow={`${data.role_applied} · Results`} title="Your Skill Confidence Score" description="A per-skill breakdown, with the reasoning behind each score." />

      <Card className="p-6 mb-5 flex items-center gap-6">
        <RingGauge value={data.overall.score} size={104} tone="teal" sublabel="/ 100" />
        <div>
          <p className="font-display text-xl text-ink">{data.overall.label}</p>
          <p className="text-sm text-muted mt-1">Based on {data.bands.filter((b) => b.score != null).length} completed tasks across your selected skills.</p>
          <Button variant="ghost" className="mt-2 px-0">Download PDF summary</Button>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        {data.bands.map((b) => (
          <Card key={b.skill} className="p-4">
            <div className="flex items-center gap-4">
              <RingGauge value={b.score} size={56} stroke={6} tone={BAND_TONE[b.band]} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-ink">{b.skill}</p>
                  <Badge tone={BAND_TONE[b.band]}>{b.band}</Badge>
                </div>
                <Why text={b.why} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex justify-end mt-6">
        <Link to="/candidate/applications"><Button variant="secondary">View application status</Button></Link>
      </div>
    </div>
  );
}
