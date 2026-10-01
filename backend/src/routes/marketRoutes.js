import express from 'express';
import {
  getTicker,
  getTickersList,
  getCandles,
  getMarketConfig,
} from '../controllers/marketController.js';

const router = express.Router();

router.get('/config', getMarketConfig);
router.get('/tickers', getTickersList);
router.get('/:symbol/candles', getCandles);
router.get('/:symbol', getTicker);

export default router;
