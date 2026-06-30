# React Candlesticks Crypto Price Chart Example

A React example that uses [`react-candlesticks`](https://www.npmjs.com/package/react-candlesticks) to build an interactive crypto price chart with free public market data.

The demo fetches OHLCV candles from the Binance Spot API and renders them with candlesticks, volume, optional chart styles, and technical indicators.

## Features

- Fetches public crypto kline/candlestick data from Binance
- Supports BTCUSDT, ETHUSDT, SOLUSDT, and BNBUSDT
- Lets users change candle granularity
- Switches between candlesticks, OHLC bars, and area charts
- Shows a synchronized volume panel
- Adds and removes SMA, EMA, Bollinger Bands, RSI, and MACD indicators
- Uses React, TypeScript, Vite, and `react-candlesticks`

## Getting Started

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Data Source

This example uses the public Binance kline endpoint:

```text
https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=300
```

No API key is required for this tutorial-style example. For production apps, consider routing market data through your own backend so you can cache responses, handle rate limits, and normalize data across providers.

## Learn More

- [`react-candlesticks` on npm](https://www.npmjs.com/package/react-candlesticks)
- [`react-candlesticks` docs](https://docs.reactcandlesticks.com/docs/getting-started)
- [Binance Spot API kline docs](https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints#klinecandlestick-data)
