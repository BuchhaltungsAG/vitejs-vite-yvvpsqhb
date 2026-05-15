import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  ReferenceLine,
  Legend,
} from 'recharts';

const C = {
  bg: '#08080f',
  panel: 'rgba(255,255,255,0.032)',
  border: 'rgba(255,255,255,0.075)',
  v: '#8b7cf8',
  t: '#2dd4bf',
  gold: '#f5c518',
  green: '#4ade80',
  red: '#f87171',
  txt: '#ede9fc',
  muted: '#6a6384',
  sub: '#9d97b8',
};

const fmt = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (a >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return Math.round(n).toString();
};
const chf = (n: number) => `CHF ${fmt(n)}`;
const MO = [
  'Jan',
  'Feb',
  'Mär',
  'Apr',
  'Mai',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Okt',
  'Nov',
  'Dez',
];

const INIT = {
  seatPrice: 100,
  years: 4,
  fixedCosts: 250_000,
  segments: [
    {
      id: 'sp',
      label: 'Specialist Publishers',
      short: 'Verlage',
      color: C.v,
      icon: '📚',
      gmbShare: 30,
      tiers: [
        { size: 'Small', seats: 15, churnPct: 8, wachstumPct: 5, newPerMonth: 2.0 },
        { size: 'Medium', seats: 60, churnPct: 5, wachstumPct: 5, newPerMonth: 0.8 },
        { size: 'Large', seats: 200, churnPct: 3, wachstumPct: 5, newPerMonth: 0.2 },
      ],
    },
    {
      id: 'sn',
      label: 'Standards & Norms',
      short: 'Normen',
      color: C.t,
      icon: '📋',
      gmbShare: 35,
      tiers: [
        { size: 'Small', seats: 20, churnPct: 4, wachstumPct: 5, newPerMonth: 0.9 },
        { size: 'Medium', seats: 80, churnPct: 2, wachstumPct: 5, newPerMonth: 0.3 },
        { size: 'Large', seats: 300, churnPct: 1, wachstumPct: 5, newPerMonth: 0.08 },
      ],
    },
  ],
};

const Sl = ({ label, val, min, max, step, set, disp }: any) => (
  <div style={{ marginBottom: 13 }}>
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 4,
      }}
    >
      <span
        style={{
          fontSize: 11,
          color: C.sub,
          fontFamily: "'DM Mono',monospace",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: 11,
          color: C.txt,
          fontFamily: "'DM Mono',monospace",
          fontWeight: 600,
        }}
      >
        {disp(val)}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={val}
      onChange={(e) => set(Number(e.target.value))}
      style={{ width: '100%', accentColor: C.v, cursor: 'pointer', height: 3 }}
    />
  </div>
);

const KPI = ({ label, val, sub, color, neg }: any) => (
  <div
    style={{
      background: C.panel,
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: '14px 18px',
      flex: 1,
      minWidth: 120,
    }}
  >
    <div
      style={{
        fontSize: 9,
        color: C.muted,
        letterSpacing: '0.13em',
        fontFamily: "'DM Mono',monospace",
        marginBottom: 6,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontSize: 18,
        fontWeight: 700,
        fontFamily: "'Cormorant Garamond',serif",
        color: neg ? C.red : color || C.txt,
      }}
    >
      {val}
    </div>
    {sub && (
      <div style={{ fontSize: 9, color: C.muted, marginTop: 3 }}>{sub}</div>
    )}
  </div>
);

const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: '#09090f',
        border: `1px solid ${C.border}`,
        borderRadius: 9,
        padding: '10px 14px',
      }}
    >
      <div
        style={{
          color: C.sub,
          fontFamily: "'DM Mono',monospace",
          marginBottom: 7,
          fontSize: 10,
        }}
      >
        {label}
      </div>
      {payload.map((p: any) => (
        <div
          key={p.name}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 4,
          }}
        >
          <span style={{ color: C.muted }}>{p.name}</span>
          <span style={{ color: p.color, fontWeight: 700 }}>
            {chf(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

const TierRow = ({ tier, color, seatPrice, gmbShare, onChange }: any) => {
  const annualRev = tier.seats * seatPrice * (gmbShare / 100);
  return (
    <div style={{ borderTop: `1px solid ${C.border}`, padding: '12px 0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background:
                tier.size === 'Small'
                  ? 'rgba(255,255,255,0.2)'
                  : tier.size === 'Medium'
                  ? 'rgba(255,255,255,0.5)'
                  : color,
            }}
          />
          <span
            style={{
              fontSize: 12,
              color: C.txt,
              fontWeight: 600,
              fontFamily: "'DM Mono',monospace",
            }}
          >
            {tier.size}
          </span>
        </div>
        <div
          style={{
            fontSize: 10,
            color,
            fontFamily: "'DM Mono',monospace",
            background: `${color}18`,
            padding: '2px 8px',
            borderRadius: 6,
          }}
        >
          {chf(annualRev)} GMB-Rev/Kunde/J
        </div>
      </div>
      <div
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}
      >
        {[
          {
            key: 'seats',
            label: 'Seats/Kunde',
            min: 1,
            max: 1000,
            step: 1,
            disp: (v: number) => `${v} Seats`,
          },
          {
            key: 'newPerMonth',
            label: 'Neukunden/Mo',
            min: 0,
            max: 10,
            step: 0.1,
            disp: (v: number) => `${v}`,
          },
          {
            key: 'churnPct',
            label: 'Churn %/Jahr',
            min: 0,
            max: 30,
            step: 0.5,
            disp: (v: number) => `${v}%`,
          },
          {
            key: 'wachstumPct',
            label: 'Wachstum %/Jahr',
            min: 0,
            max: 30,
            step: 0.5,
            disp: (v: number) => `${v}%`,
          },
        ].map((f) => (
          <div key={f.key}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 3,
              }}
            >
              <span
                style={{
                  fontSize: 9,
                  color: C.muted,
                  fontFamily: "'DM Mono',monospace",
                  letterSpacing: '0.08em',
                }}
              >
                {f.label}
              </span>
              <span
                style={{
                  fontSize: 9,
                  color: C.txt,
                  fontFamily: "'DM Mono',monospace",
                  fontWeight: 600,
                }}
              >
                {f.disp((tier as any)[f.key])}
              </span>
            </div>
            <input
              type="range"
              min={f.min}
              max={f.max}
              step={f.step}
              value={(tier as any)[f.key]}
              onChange={(e) => onChange(f.key, Number(e.target.value))}
              style={{
                width: '100%',
                accentColor: color,
                cursor: 'pointer',
                height: 3,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

function berechneSeats({
  monat,
  start,
  neukunden,
  seats_per_kunde,
  wachstum,
  churn,
  seats_prev,
}: {
  monat: number;
  start: number;
  neukunden: number;
  seats_per_kunde: number;
  wachstum: number;
  churn: number;
  seats_prev: number;
}): number {
  if (monat === 1) {
    return start + neukunden * seats_per_kunde;
  }
  return (
    seats_prev * (1 + wachstum / 12) * (1 - churn / 12) +
    neukunden * seats_per_kunde
  );
}

export default function App() {
  const [seatPrice, setSeatPrice] = useState(INIT.seatPrice);
  const [years, setYears] = useState(INIT.years);
  const [fixed, setFixed] = useState(INIT.fixedCosts);
  const [segs, setSegs] = useState(INIT.segments);
  const [tab, setTab] = useState('revenue');
  const [activeSeg, setActiveSeg] = useState<string | null>(null);

  const updateTier = (si: number, ti: number, key: string, val: number) =>
    setSegs((prev) =>
      prev.map((s, i) =>
        i !== si
          ? s
          : {
              ...s,
              tiers: s.tiers.map((t, j) =>
                j !== ti ? t : { ...t, [key]: val }
              ),
            }
      )
    );
  const updateSeg = (si: number, key: string, val: number) =>
    setSegs((prev) =>
      prev.map((s, i) => (i !== si ? s : { ...s, [key]: val }))
    );

  const { chartData, yearData, lastMonth, runwayMonth } = useMemo(() => {
    const months = years * 12;
    const seatsPrev = segs.map((s) => s.tiers.map(() => 0));
    const rows: any[] = [];
    let cumEbit = 0;
    for (let i = 0; i < months; i++) {
      const yr = Math.floor(i / 12),
        mo = i % 12;
      let spRev = 0,
        snRev = 0,
        spSeats = 0,
        snSeats = 0;
      segs.forEach((seg, si) => {
        seg.tiers.forEach((tier, ti) => {
          const seats = berechneSeats({
            monat: i + 1,
            start: 0,
            neukunden: tier.newPerMonth,
            seats_per_kunde: tier.seats,
            wachstum: tier.wachstumPct / 100,
            churn: tier.churnPct / 100,
            seats_prev: seatsPrev[si][ti],
          });
          seatsPrev[si][ti] = seats;
          const monthlyRev = (seats * seatPrice * (seg.gmbShare / 100)) / 12;
          if (si === 0) {
            spRev += monthlyRev;
            spSeats += seats;
          } else {
            snRev += monthlyRev;
            snSeats += seats;
          }
        });
      });
      const totalRev = spRev + snRev,
        ebit = totalRev - fixed;
      cumEbit += ebit;
      rows.push({
        i,
        label: i % 3 === 0 ? `${MO[mo]} Y${yr + 1}` : '',
        fullLabel: `${MO[mo]} Y${yr + 1}`,
        spRev,
        snRev,
        totalRev,
        totalRevenue: totalRev,
        costs: fixed,
        ebit,
        cumEbit,
        spSeats: Math.round(spSeats),
        snSeats: Math.round(snSeats),
        totalSeats: Math.round(spSeats + snSeats),
        arr: totalRev * 12,
      });
    }
    const yearData = Array.from({ length: years }, (_, y) => {
      const sl = rows.slice(y * 12, (y + 1) * 12);
      return {
        y: y + 1,
        totalRev: sl.reduce((s, r) => s + r.totalRev, 0),
        costs: sl.reduce((s, r) => s + r.costs, 0),
        ebit: sl.reduce((s, r) => s + r.ebit, 0),
        endSeats: sl[sl.length - 1].totalSeats,
        spRev: sl.reduce((s, r) => s + r.spRev, 0),
        snRev: sl.reduce((s, r) => s + r.snRev, 0),
      };
    });
    const last = rows[rows.length - 1],
      rnIdx = rows.findIndex((r) => r.ebit > 0);
    return {
      chartData: rows,
      yearData,
      lastMonth: last,
      runwayMonth: rnIdx >= 0 ? rows[rnIdx].fullLabel : '–',
    };
  }, [segs, seatPrice, fixed, years]);

  const TABS = [
    { k: 'revenue', l: 'Revenue' },
    { k: 'streams', l: 'SP vs SN' },
    { k: 'ebit', l: 'EBIT' },
    { k: 'cf', l: 'Cashflow' },
    { k: 'seats', l: 'Seats' },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: C.bg,
        color: C.txt,
        fontFamily: "'DM Sans',system-ui,sans-serif",
        backgroundImage: `radial-gradient(ellipse 60% 40% at 20% 10%, rgba(139,124,248,0.12) 0%, transparent 60%)`,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500;600&display=swap');
        *{box-sizing:border-box;}
        input[type=range]{height:3px;border-radius:3px;background:rgba(255,255,255,0.09);outline:none;-webkit-appearance:none;appearance:none;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:currentColor;cursor:pointer;}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-thumb{background:#1a1a2e;border-radius:3px;}
        .tab{background:none;border:none;cursor:pointer;padding:7px 13px;border-radius:8px;font-size:11px;color:#6a6384;transition:all 0.15s;}
        .tab:hover{background:rgba(139,124,248,0.1);color:#c4b8fc;}
        .tab.on{background:rgba(139,124,248,0.18);color:#c4b8fc;border:1px solid rgba(139,124,248,0.25);}
        .seg-tab{background:none;border:1px solid rgba(255,255,255,0.07);cursor:pointer;padding:4px 10px;border-radius:6px;font-size:10px;color:#6a6384;font-family:'DM Mono',monospace;transition:all 0.15s;}
        .seg-tab:hover{color:#ede9fc;}.seg-tab.on{color:#ede9fc;border-color:rgba(255,255,255,0.2);}
      `}</style>
      <div
        style={{
          padding: '20px 28px',
          borderBottom: `1px solid ${C.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 9,
              letterSpacing: '0.2em',
              color: C.muted,
              fontFamily: "'DM Mono',monospace",
              marginBottom: 4,
            }}
          >
            GET MORE BRAIN · FINANZMODELL
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 700,
              fontFamily: "'Cormorant Garamond',serif",
            }}
          >
            Bottom-up Lizenz-Forecast{' '}
            <span style={{ color: C.v }}>· CHF {seatPrice}.-/Seat</span>
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span
            style={{
              fontSize: 9,
              color: C.muted,
              fontFamily: "'DM Mono',monospace",
            }}
          >
            SEGMENT
          </span>
          {[
            { k: null, l: 'Alle' },
            ...segs.map((s) => ({ k: s.id, l: s.short })),
          ].map((x: any) => (
            <button
              key={x.k}
              className={`seg-tab ${activeSeg === x.k ? 'on' : ''}`}
              style={{
                borderColor:
                  activeSeg === x.k
                    ? segs.find((s) => s.id === x.k)?.color ||
                      'rgba(255,255,255,0.2)'
                    : 'rgba(255,255,255,0.07)',
                color:
                  activeSeg === x.k
                    ? segs.find((s) => s.id === x.k)?.color || C.txt
                    : undefined,
              }}
              onClick={() => setActiveSeg(x.k)}
            >
              {x.l}
            </button>
          ))}
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '310px 1fr',
          minHeight: 'calc(100vh - 65px)',
        }}
      >
        <div
          style={{
            padding: '20px 18px',
            borderRight: `1px solid ${C.border}`,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              fontSize: 9,
              letterSpacing: '0.14em',
              color: C.muted,
              fontFamily: "'DM Mono',monospace",
              marginBottom: 10,
            }}
          >
            GLOBALE PARAMETER
          </div>
          <div
            style={{
              background: C.panel,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              padding: '16px 18px',
              marginBottom: 16,
            }}
          >
            <Sl
              label="Preis pro Seat / Jahr"
              val={seatPrice}
              min={20}
              max={500}
              step={5}
              set={setSeatPrice}
              disp={(v: number) => `CHF ${v}`}
            />
            <Sl
              label="Fixkosten / Monat"
              val={fixed}
              min={50_000}
              max={600_000}
              step={5_000}
              set={setFixed}
              disp={(v: number) => chf(v)}
            />
            <Sl
              label="Prognose-Horizont"
              val={years}
              min={1}
              max={6}
              step={1}
              set={setYears}
              disp={(v: number) => `${v} Jahre`}
            />
          </div>
          {segs.map((seg, si) => (
            <div
              key={seg.id}
              style={{
                background: C.panel,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                padding: '16px 18px',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <span style={{ fontSize: 18 }}>{seg.icon}</span>
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      color: seg.color,
                      fontWeight: 700,
                      fontFamily: "'DM Mono',monospace",
                    }}
                  >
                    {seg.short}
                  </div>
                  <div style={{ fontSize: 10, color: C.muted }}>
                    {seg.id === 'sp'
                      ? 'Fachverlage — digitale Lizenzen'
                      : 'Normen & Standards — Compliance'}
                  </div>
                </div>
              </div>
              <Sl
                label="GMB Revenue Share"
                val={seg.gmbShare}
                min={10}
                max={65}
                step={1}
                set={(v: number) => updateSeg(si, 'gmbShare', v)}
                disp={(v: number) => `${v}%`}
              />
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: '0.1em',
                  color: C.muted,
                  fontFamily: "'DM Mono',monospace",
                  marginBottom: 4,
                }}
              >
                KUNDENSEGMENTE
              </div>
              {seg.tiers.map((tier, ti) => (
                <TierRow
                  key={tier.size}
                  tier={tier}
                  color={seg.color}
                  seatPrice={seatPrice}
                  gmbShare={seg.gmbShare}
                  onChange={(k: string, v: number) => updateTier(si, ti, k, v)}
                />
              ))}
            </div>
          ))}
        </div>
        <div style={{ padding: '20px 24px', overflowY: 'auto' }}>
          <div
            style={{
              display: 'flex',
              gap: 8,
              marginBottom: 20,
              flexWrap: 'wrap',
            }}
          >
            <KPI
              label="END-ARR"
              val={chf(lastMonth.arr)}
              sub={`nach ${years} Jahren`}
              color={C.v}
            />
            <KPI
              label="SEATS TOTAL"
              val={fmt(lastMonth.totalSeats)}
              sub="aktive Lizenzen"
              color={C.t}
            />
            <KPI
              label="REVENUE / MONAT"
              val={chf(lastMonth.totalRevenue)}
              sub="GMB-Anteil"
              color={C.gold}
            />
            <KPI
              label="EBIT / MONAT"
              val={chf(lastMonth.ebit)}
              neg={lastMonth.ebit < 0}
              sub={lastMonth.ebit >= 0 ? 'profitable' : 'noch nicht profitabel'}
            />
            <KPI
              label="BREAK-EVEN"
              val={runwayMonth}
              color={C.green}
              sub="1. profit. Monat"
            />
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              marginBottom: 20,
            }}
          >
            {segs.map((seg, si) => {
              const segRev = si === 0 ? lastMonth.spRev : lastMonth.snRev;
              const segSeats = si === 0 ? lastMonth.spSeats : lastMonth.snSeats;
              const pct =
                lastMonth.totalRevenue > 0
                  ? Math.round((segRev / lastMonth.totalRevenue) * 100)
                  : 0;
              return (
                <div
                  key={seg.id}
                  style={{
                    background: C.panel,
                    border: `1px solid ${C.border}`,
                    borderRadius: 12,
                    padding: '16px 18px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 7 }}
                    >
                      <span style={{ fontSize: 16 }}>{seg.icon}</span>
                      <span
                        style={{
                          fontSize: 11,
                          color: seg.color,
                          fontFamily: "'DM Mono',monospace",
                          fontWeight: 600,
                        }}
                      >
                        {seg.short}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 10,
                        color: C.muted,
                        fontFamily: "'DM Mono',monospace",
                      }}
                    >
                      {pct}% Share
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: seg.color,
                      fontFamily: "'Cormorant Garamond',serif",
                    }}
                  >
                    {chf(segRev)}
                    <span style={{ fontSize: 13, color: C.muted }}>/Mo</span>
                  </div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    <span style={{ fontSize: 10, color: C.muted }}>
                      <span style={{ color: C.sub }}>{fmt(segSeats)}</span>{' '}
                      Seats
                    </span>
                    <span style={{ fontSize: 10, color: C.muted }}>
                      <span style={{ color: C.sub }}>{seg.gmbShare}%</span>{' '}
                      GMB-Share
                    </span>
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                    {['Small', 'Medium', 'Large'].map((sz, ti) => (
                      <div
                        key={sz}
                        style={{
                          flex: 1,
                          fontSize: 9,
                          color: C.muted,
                          fontFamily: "'DM Mono',monospace",
                          textAlign: 'center',
                        }}
                      >
                        <div
                          style={{
                            height: 3,
                            borderRadius: 2,
                            marginBottom: 3,
                            background:
                              ti === 2
                                ? seg.color
                                : ti === 1
                                ? 'rgba(255,255,255,0.3)'
                                : 'rgba(255,255,255,0.1)',
                          }}
                        />
                        {sz}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div
            style={{
              background: C.panel,
              border: `1px solid ${C.border}`,
              borderRadius: 14,
              padding: '18px 20px',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: 3,
                marginBottom: 16,
                paddingLeft: 4,
              }}
            >
              {TABS.map((t) => (
                <button
                  key={t.k}
                  className={`tab ${tab === t.k ? 'on' : ''}`}
                  onClick={() => setTab(t.k)}
                >
                  {t.l}
                </button>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={280}>
              {tab === 'streams' ? (
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={fmt}
                  />
                  <Tooltip content={<Tip />} />
                  <Legend wrapperStyle={{ fontSize: 10, color: C.muted }} />
                  <Bar
                    dataKey="spRev"
                    name="Specialist Publishers"
                    stackId="a"
                    fill={C.v}
                  />
                  <Bar
                    dataKey="snRev"
                    name="Standards & Norms"
                    stackId="a"
                    fill={C.t}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              ) : tab === 'seats' ? (
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.v} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={C.v} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.t} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={C.t} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={fmt}
                  />
                  <Tooltip content={<Tip />} />
                  <Legend wrapperStyle={{ fontSize: 10, color: C.muted }} />
                  <Area
                    type="monotone"
                    dataKey="spSeats"
                    name="Verlage Seats"
                    stroke={C.v}
                    strokeWidth={2}
                    fill="url(#gv)"
                  />
                  <Area
                    type="monotone"
                    dataKey="snSeats"
                    name="Normen Seats"
                    stroke={C.t}
                    strokeWidth={2}
                    fill="url(#gt)"
                  />
                </AreaChart>
              ) : (
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.v} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={C.v} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.muted} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={C.muted} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: C.muted }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={fmt}
                  />
                  <Tooltip content={<Tip />} />
                  {(tab === 'ebit' || tab === 'cf') && (
                    <ReferenceLine
                      y={0}
                      stroke="rgba(255,255,255,0.15)"
                      strokeDasharray="4 4"
                    />
                  )}
                  {tab === 'revenue' && (
                    <>
                      <Area
                        type="monotone"
                        dataKey="costs"
                        name="Fixkosten"
                        stroke={C.muted}
                        strokeWidth={1.5}
                        fill="url(#g2)"
                        strokeDasharray="4 4"
                      />
                      <Area
                        type="monotone"
                        dataKey="totalRev"
                        name="Revenue"
                        stroke={C.v}
                        strokeWidth={2}
                        fill="url(#g1)"
                      />
                    </>
                  )}
                  {tab === 'ebit' && (
                    <Area
                      type="monotone"
                      dataKey="ebit"
                      name="EBIT"
                      stroke={C.green}
                      strokeWidth={2}
                      fill="url(#g1)"
                    />
                  )}
                  {tab === 'cf' && (
                    <Area
                      type="monotone"
                      dataKey="cumEbit"
                      name="Kum. Cashflow"
                      stroke={C.gold}
                      strokeWidth={2}
                      fill="url(#g1)"
                    />
                  )}
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
          <div
            style={{
              background: C.panel,
              border: `1px solid ${C.border}`,
              borderRadius: 14,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '12px 18px',
                borderBottom: `1px solid ${C.border}`,
                fontSize: 9,
                letterSpacing: '0.14em',
                color: C.muted,
                fontFamily: "'DM Mono',monospace",
              }}
            >
              JAHRESÜBERSICHT
            </div>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 11,
              }}
            >
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                  {[
                    'Jahr',
                    'Seats',
                    'Revenue (GMB-Anteil)',
                    'Fixkosten',
                    'EBIT',
                    'Marge',
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '9px 14px',
                        textAlign: 'left',
                        color: C.muted,
                        fontFamily: "'DM Mono',monospace",
                        fontSize: 9,
                        letterSpacing: '0.1em',
                        fontWeight: 500,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {yearData.map((row) => {
                  const marge =
                    row.totalRev > 0
                      ? ((row.ebit / row.totalRev) * 100).toFixed(1)
                      : '–';
                  return (
                    <tr
                      key={row.y}
                      style={{ borderTop: `1px solid ${C.border}` }}
                    >
                      <td
                        style={{
                          padding: '11px 14px',
                          color: C.v,
                          fontFamily: "'DM Mono',monospace",
                          fontWeight: 600,
                        }}
                      >
                        Y{row.y}
                      </td>
                      <td style={{ padding: '11px 14px', color: C.t }}>
                        {fmt(row.endSeats)}
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        {chf(row.totalRev)}
                      </td>
                      <td style={{ padding: '11px 14px', color: C.muted }}>
                        {chf(row.costs)}
                      </td>
                      <td
                        style={{
                          padding: '11px 14px',
                          color: row.ebit >= 0 ? C.green : C.red,
                          fontWeight: 600,
                        }}
                      >
                        {chf(row.ebit)}
                      </td>
                      <td
                        style={{
                          padding: '11px 14px',
                          color: Number(marge) >= 0 ? C.green : C.red,
                        }}
                      >
                        {marge}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
