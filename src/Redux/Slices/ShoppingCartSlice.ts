import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// --- שינוי כאן ---
// 1. מייבאים את המודל של פריט הסל מתיקיית המודלים שלך
// וודאי שהנתיב (../../Models/ShoppingCart) נכון אצלך!
import {  ShoppingCartModel } from '../../Models/ShoppingCart'; // ייבאתי את המודל בשם ShoppingCartModel כדי למנוע התנגשות שמות

// 2. הגדרת המצב (State) של ה-slice של סל הקניות.
// המערך 'items' יכיל פריטים מהטיפוס ShoppingCartModel.
interface CartState {
  items: ShoppingCartModel[]; // מערך שיחזיק את כל הציורים שהוספנו לסל, בטיפוס ShoppingCartModel
}

const initialState: CartState = {
  items: [], // בתחילה, עגלת הקניות ריקה
};

const cartSlice = createSlice({
  name: 'cart', // שם ה-slice הזה. המידע יהיה נגיש דרך state.cart
  initialState, // המצב ההתחלתי שהגדרנו

  // הגדרת ה-Reducers (הפונקציות שמשנות את המצב)
  reducers: {
    // פונקציה: "הוסף פריט לסל"
    // ה-action.payload כאן הוא פריט מהטיפוס ShoppingCartModel
    addItemToCart: (state, action: PayloadAction<ShoppingCartModel>) => {
      const newItem = action.payload; // זהו הציור שרוצים להוסיף (כולל כמות!)
      // בודקים אם הפריט כבר קיים בסל לפי ה-ID שלו
      const existingItem = state.items.find(item => item.id === newItem.id); 

      if (existingItem) {
        // אם הציור כבר קיים בסל, רק מעדכנים את הכמות שלו
        existingItem.amount += newItem.amount;
      } else {
        // אם הציור לא קיים, מוסיפים אותו כפריט חדש למערך
        state.items.push(newItem);
      }
    },

    // פונקציה: "הסר פריט מהסל"
    // ה-payload הוא ה-ID של הפריט להסרה
    removeItemFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },

    // פונקציה: "עדכן כמות של פריט קיים בסל"
    updateItemQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const { id, quantity } = action.payload; // מקבלים את ה-ID והכמות החדשה
      const existingItem = state.items.find(item => item.id === id);
      if (existingItem) {
        existingItem.amount = quantity; // מעדכנים את הכמות של הציור הספציפי
      }
    },

    // פונקציה: "נקה את כל הסל"
    clearCart: (state) => {
      state.items = []; // מאפסים את מערך הפריטים - הסל מתרוקן
    }
  },
});

// ייצוא ה-Actions שנוצרו אוטומטית (כדי לשלוח אותם מהקומפוננטות)
export const { addItemToCart, removeItemFromCart, updateItemQuantity, clearCart } = cartSlice.actions;

// ייצוא ה-Reducer (כדי לחבר אותו ל-Store הראשי)
export default cartSlice.reducer;
