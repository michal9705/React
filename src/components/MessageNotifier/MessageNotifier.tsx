// src/Components/MessageNotifier/MessageNotifier.tsx
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../Redux/Store'; // ודא נתיב נכון ל-store
import { clearMessage } from '../../Redux/Slices/MessageSlice'; // ודא נתיב נכון ל-slice

import Snackbar from '@mui/material/Snackbar';
import MuiAlert, { AlertProps, AlertColor } from '@mui/material/Alert'; // חשוב: ייבוא AlertColor

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const MessageNotifier: React.FC = () => {
  const dispatch = useDispatch();
  const { type, text } = useSelector((state: RootState) => state.message);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (text) { // אם יש טקסט הודעה, פתח את ה-Snackbar
      setOpen(true);
    } else { // אם אין טקסט, סגור את ה-Snackbar
      setOpen(false);
    }
  }, [text]); // ה-useEffect יופעל מחדש בכל פעם שהטקסט של ההודעה משתנה

  const handleClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') { // מונע סגירה בלחיצה מחוץ להודעה
      return;
    }
    setOpen(false); // סגור את ה-Snackbar ויזואלית
    dispatch(clearMessage()); // נקה את ההודעה ב-Redux כדי לאפס את הסטייט
  };

  // **התיקון המרכזי: יצירת רכיב ה-Alert באופן מותנה מראש**
  const alertComponent = (text && type) ? (
    <Alert
      onClose={handleClose}
      severity={type as AlertColor} // ביצוע Casting ל-AlertColor
      sx={{ width: '100%' }}
    >
      {text}
    </Alert>
  ) : undefined; // **חשוב: אם אין הודעה, הגדר כ-undefined (במקום null)**

  return (
    <Snackbar
      open={open}
      autoHideDuration={3000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      {/* העברת המשתנה שיצרנו כילד ל-Snackbar */}
      {alertComponent}
    </Snackbar>
  );
};

export default MessageNotifier;