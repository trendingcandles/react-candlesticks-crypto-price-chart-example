import 'react-candlesticks/style.css';
import './App.css';
import { useEffect, useMemo, useState } from 'react';
import type { ChartProps, DataPoint } from 'react-candlesticks';
import {
  Area,
  BollingerBands,
  Candlesticks,
  Chart,
  EMA,
  MACD,
  OhlcBars,
  Panel,
  RSI,
  SMA,
  VolumeBars,
} from 'react-candlesticks';

type BinanceInterval = '15m' | '1h' | '4h' | '1d';
type ChartType = 'candles' | 'ohlc' | 'area';
type OverlayIndicator = 'sma' | 'ema' | 'bollinger';
type PanelIndicator = 'rsi' | 'macd';
type Granularity = NonNullable<ChartProps['granularity']>;

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'] as const;
const INTERVALS: BinanceInterval[] = ['15m', '1h', '4h', '1d'];
const CHART_TYPES: ChartType[] = ['candles', 'ohlc', 'area'];
const OVERLAY_INDICATORS: OverlayIndicator[] = ['sma', 'ema', 'bollinger'];
const PANEL_INDICATORS: PanelIndicator[] = ['rsi', 'macd'];

const INTERVAL_TO_GRANULARITY: Record<BinanceInterval, Granularity> = {
  '15m': 'm15',
  '1h': 'h1',
  '4h': 'h4',
  '1d': 'd1',
};

type BinanceKline = [
  number,
  string,
  string,
  string,
  string,
  string,
  number,
  string,
  number,
  string,
  string,
  string,
];

function toDataPoint(kline: BinanceKline): DataPoint {
  return {
    time: new Date(kline[0]).toISOString(),
    open: Number(kline[1]),
    high: Number(kline[2]),
    low: Number(kline[3]),
    close: Number(kline[4]),
    volume: Number(kline[5]),
  };
}

async function fetchCryptoCandles(
  symbol: string,
  interval: BinanceInterval,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    symbol,
    interval,
    limit: '300',
  });

  const response = await fetch(
    `https://api.binance.com/api/v3/klines?${params}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Binance request failed: ${response.status}`);
  }

  const rows = (await response.json()) as BinanceKline[];
  return rows.map(toDataPoint);
}

export default function App() {
  const [symbol, setSymbol] = useState<(typeof SYMBOLS)[number]>('BTCUSDT');
  const [interval, setInterval] = useState<BinanceInterval>('1h');
  const [chartType, setChartType] = useState<ChartType>('candles');
  const [overlays, setOverlays] = useState<Record<OverlayIndicator, boolean>>({
    sma: true,
    ema: false,
    bollinger: true,
  });
  const [panels, setPanels] = useState<Record<PanelIndicator, boolean>>({
    rsi: false,
    macd: true,
  });
  const [data, setData] = useState<DataPoint[]>([]);
  const [status, setStatus] = useState('Loading candles...');

  useEffect(() => {
    const controller = new AbortController();

    setStatus('Loading candles...');

    fetchCryptoCandles(symbol, interval, controller.signal)
      .then((candles) => {
        setData(candles);
        setStatus('');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        setStatus('Unable to load crypto data. Try another interval or symbol.');
      });

    return () => controller.abort();
  }, [symbol, interval]);

  const granularity = INTERVAL_TO_GRANULARITY[interval];
  const hasPanelIndicator = useMemo(
    () => Object.values(panels).some(Boolean),
    [panels],
  );

  const toggleOverlay = (indicator: OverlayIndicator) => {
    setOverlays((current) => ({
      ...current,
      [indicator]: !current[indicator],
    }));
  };

  const togglePanel = (indicator: PanelIndicator) => {
    setPanels((current) => ({
      ...current,
      [indicator]: !current[indicator],
    }));
  };

  return (
    <main className="crypto-dashboard">
      <div className="toolbar" aria-label="Crypto chart controls">
        <label>
          Symbol
          <select value={symbol} onChange={(event) => setSymbol(event.target.value as typeof symbol)}>
            {SYMBOLS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          Granularity
          <select value={interval} onChange={(event) => setInterval(event.target.value as BinanceInterval)}>
            {INTERVALS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          Chart type
          <select value={chartType} onChange={(event) => setChartType(event.target.value as ChartType)}>
            {CHART_TYPES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <div className="toggle-group" aria-label="Overlay indicators">
          {OVERLAY_INDICATORS.map((indicator) => (
            <button
              key={indicator}
              type="button"
              className={overlays[indicator] ? 'is-active' : ''}
              onClick={() => toggleOverlay(indicator)}
            >
              {indicator}
            </button>
          ))}
        </div>

        <div className="toggle-group" aria-label="Panel indicators">
          {PANEL_INDICATORS.map((indicator) => (
            <button
              key={indicator}
              type="button"
              className={panels[indicator] ? 'is-active' : ''}
              onClick={() => togglePanel(indicator)}
            >
              {indicator}
            </button>
          ))}
        </div>
      </div>

      <section className="chart-wrap" aria-label={`${symbol} ${interval} crypto price chart`}>
        {status ? <p className="chart-status">{status}</p> : null}

        {data.length > 0 ? (
          <Chart
            data={data}
            granularity={granularity}
            theme="dark"
            initialScrollToLatest
            scaleSmoothing
          >
            <Panel heightRatio={3}>
              {chartType === 'candles' ? <Candlesticks /> : null}
              {chartType === 'ohlc' ? <OhlcBars /> : null}
              {chartType === 'area' ? <Area /> : null}
              {overlays.sma ? <SMA period={20} /> : null}
              {overlays.ema ? <EMA period={50} /> : null}
              {overlays.bollinger ? <BollingerBands /> : null}
            </Panel>

            <Panel>
              <VolumeBars />
            </Panel>

            {hasPanelIndicator && panels.rsi ? (
              <Panel>
                <RSI />
              </Panel>
            ) : null}

            {hasPanelIndicator && panels.macd ? (
              <Panel>
                <MACD />
              </Panel>
            ) : null}
          </Chart>
        ) : null}
      </section>
    </main>
  );
}