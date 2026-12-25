import rawFoods from '../../data/foods_lk.json';
import type { FoodsDataset } from '../types/nutrition';

const foodsDataset = rawFoods as unknown as FoodsDataset;
export default foodsDataset;
