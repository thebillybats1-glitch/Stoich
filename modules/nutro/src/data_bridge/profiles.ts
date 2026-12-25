import rawProfiles from '../../data/profiles_lk.json';
import type { ProfilesDataset } from '../types/nutrition';

const profilesDataset = rawProfiles as unknown as ProfilesDataset;
export default profilesDataset;
