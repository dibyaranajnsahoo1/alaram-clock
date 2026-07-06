/**
 * @fileoverview Redux store configuration.
 *
 * Creates and exports the single Redux store for the application.
 * All state reads (useSelector) and writes (useDispatch) flow through here.
 */

import { createStore } from 'redux';
import rootReducer     from './reducers/rootReducer';

/**
 * The single Redux store instance.
 * Wrap the root component with <Provider store={store}> to make it available
 * to every connected component in the tree.
 *
 * @type {import('redux').Store}
 */
const store = createStore(rootReducer);

export default store;
