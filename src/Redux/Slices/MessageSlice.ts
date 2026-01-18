import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// וודא ש-interface זה מיוצא!
export interface MessageState { 
  type: 'success' | 'error' | null;
  text: string | null;
}

const initialState: MessageState = {
  type: null,
  text: null,
};

const messageSlice = createSlice({
  name: 'message',
  initialState,
  reducers: {
    setMessage: (state, action: PayloadAction<{ type: 'success' | 'error'; text: string }>) => {
      state.type = action.payload.type;
      state.text = action.payload.text;
    },
    clearMessage: (state) => {
      state.type = null;
      state.text = null;
    },
  },
});

export const { setMessage, clearMessage } = messageSlice.actions;
export default messageSlice.reducer;


