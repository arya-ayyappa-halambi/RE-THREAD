import { isFirebaseEnabled } from './firebase/config';
import { authFirebase } from './firebase/auth.firebase';
import { catalogFirebase } from './firebase/catalog.firebase';
import { sellingFirebase } from './firebase/selling.firebase';
import { sellerFirebase } from './firebase/seller.firebase';
import { authMock } from './mock/auth.mock';
import { catalogMock } from './mock/catalog.mock';
import { sellingMock } from './mock/selling.mock';
import { sellerMock } from './mock/seller.mock';

export const auth = isFirebaseEnabled ? authFirebase : authMock;
export const catalog = isFirebaseEnabled ? catalogFirebase : catalogMock;
export const selling = isFirebaseEnabled ? sellingFirebase : sellingMock;
export const seller = isFirebaseEnabled ? sellerFirebase : sellerMock;

export { offersMock as offers } from './mock/offers.mock';
export { ordersMock as orders } from './mock/orders.mock';
export { rentalsMock as rentals } from './mock/rentals.mock';
export { aiCheckMock as aiCheck } from './mock/aiCheck.mock';
export { supportMock as support } from './mock/support.mock';
export { adminMock as admin } from './mock/admin.mock';
export { db, initDb } from './mock/db';
export { INITIAL_ARTICLES } from './mock/seed/articles.seed';
