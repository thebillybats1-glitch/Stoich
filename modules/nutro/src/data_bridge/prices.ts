import rawPrices from '../../data/prices_latest.json';
import type { PricesDataset } from '../types/nutrition';

const pricesDataset = rawPrices as unknown as PricesDataset;
export default pricesDataset;
