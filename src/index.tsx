import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './Redux/Store'; // **החזרי את הייבוא הזה!**
// הסירי את שתי השורות האלה, כי את לא צריכה להגדיר את ה-store כאן:
// import { configureStore } from '@reduxjs/toolkit';
// import UserSlice from './Redux/Slices/UserSlice';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// הסירי את הגדרת ה-store המקומית הזו, כי את מייבאת אותו כבר:
// const store = configureStore({
//   reducer: UserSlice
// });

root.render(
  <React.StrictMode>
    <Provider store={store}> {/* העבירי את ה-store שייבאת */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

reportWebVitals();