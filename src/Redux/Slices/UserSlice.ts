import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../Models/User'; // *** ודא שהנתיב למודל המשתמש שלך הוא אכן כזה ושמו 'UserModel' ***

 export interface UserState {
  currentUser: User | null;
}

const initialState: UserState = {
  currentUser: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // פעולה להגדרת המשתמש המחובר (לדוגמה, לאחר לוגין)
    setUser: (state, action: PayloadAction<User | null>) => { // שינוי ל-UserModel | null כדי לאפשר גם הגדרה ל-null
      state.currentUser = action.payload;
    },

    // *** זוהי הפעולה החדשה שנוספה לעדכון פרטי המשתמש ***
    updateUser: (state, action: PayloadAction<User>) => {
      // רדיוסר זה יעדכן את אובייקט ה-currentUser בסטייט
      // עם הנתונים החדשים שמגיעים ב-action.payload.
      // Redux Toolkit עם Immer מטפל אוטומטית ביצירת סטייט חדש ובלתי מוטטיבי.
      state.currentUser = action.payload;
    },
    
    // פעולה לניקוי משתמש (לדוגמה, בלוגאאוט)
    clearUser: (state) => {
      state.currentUser = null;
    },
  },
});

// *** חשוב: עכשיו אנחנו מייצאים גם את updateUser ***
export const { setUser, updateUser, clearUser } = userSlice.actions;
export default userSlice.reducer;