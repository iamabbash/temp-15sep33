// store.tsx
import { createStore } from 'redux';

const initialState = {
    sidebarOpen: false
}

function reducer(state: any = initialState, action: any) {
    state = JSON.parse(JSON.stringify(state));
    if (action) {
        switch (action.type) {
            case "OPEN": state.sidebarOpen = true; break;
            case "CLOSE": state.sidebarOpen = false; break;
        }
    }
    return state;
  }
  
export default createStore(reducer);

