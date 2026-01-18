import { configureStore } from '@reduxjs/toolkit';

// ייבוא הסלייסים והטיפוסים שלהם
import userReducer, { UserState } from './Slices/UserSlice'; 
import cartReducer from './Slices/ShoppingCartSlice'; // *** חשוב: ייבוא מ-ShoppingCartSlice ***
import messageReducer, { MessageState } from './Slices/MessageSlice';

// הסר את כל ההצהרות המפורשות או הכפולות של RootState
// TypeScript ייצור את RootState באופן אוטומטי מתוך ה-store

export const store = configureStore({
  reducer: {
    // הגדרת השם של ה-"slice" בתוך ה-root state
    user: userReducer, // המידע של המשתמש יהיה נגיש דרך state.user.
    cart: cartReducer, // המידע של סל הקניות יהיה נגיש דרך state.cart.
    message: messageReducer, // המידע של הודעות המערכת יהיה נגיש דרך state.message.
  },
});

// טיפוסי TypeScript לשימוש ב-store
// זוהי הדרך הנכונה והיחידה להגדיר את RootState ב-Redux Toolkit
export type RootState = ReturnType<typeof store.getState>;

// טיפוס עבור AppDispatch
export type AppDispatch = typeof store.dispatch;