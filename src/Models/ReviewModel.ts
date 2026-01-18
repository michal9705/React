// src/Models/ReviewModel.ts
export interface ReviewModel {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
   userId?: string; // אפשרות להוסיף שדה זה לעתיד
}