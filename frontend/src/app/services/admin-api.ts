import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_URL } from '../core/api';
import { Order } from '../models/order';
import { Poem } from '../models/poem';
import { Product, ProductCategory } from '../models/product';

export type ProductInput = {
  id?: string | null;
  name: string;
  category: ProductCategory;
  price: number;
  currency?: string | null;
  image?: string | null;
  description: string;
  available: boolean;
};

export type PoemInput = {
  id?: string | null;
  date: string;
  title: string;
  body: string;
};

@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);

  listProducts(): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${API_URL}/products`)
      .pipe(catchError(this.toHebrewError('לא ניתן לטעון את המוצרים')));
  }

  createProduct(payload: ProductInput): Observable<Product> {
    return this.http
      .post<Product>(`${API_URL}/products`, payload)
      .pipe(catchError(this.toHebrewError('לא ניתן ליצור את המוצר')));
  }

  updateProduct(id: string, payload: Partial<ProductInput>): Observable<Product> {
    return this.http
      .put<Product>(`${API_URL}/products/${id}`, payload)
      .pipe(catchError(this.toHebrewError('לא ניתן לעדכן את המוצר')));
  }

  deleteProduct(id: string): Observable<void> {
    return this.http
      .delete<void>(`${API_URL}/products/${id}`)
      .pipe(catchError(this.toHebrewError('לא ניתן למחוק את המוצר')));
  }

  listPoems(): Observable<Poem[]> {
    return this.http
      .get<Poem[]>(`${API_URL}/poems`)
      .pipe(catchError(this.toHebrewError('לא ניתן לטעון את השירים')));
  }

  createPoem(payload: PoemInput): Observable<Poem> {
    return this.http
      .post<Poem>(`${API_URL}/poems`, payload)
      .pipe(catchError(this.toHebrewError('לא ניתן ליצור את השיר')));
  }

  updatePoem(id: string, payload: Partial<PoemInput>): Observable<Poem> {
    return this.http
      .put<Poem>(`${API_URL}/poems/${id}`, payload)
      .pipe(catchError(this.toHebrewError('לא ניתן לעדכן את השיר')));
  }

  deletePoem(id: string): Observable<void> {
    return this.http
      .delete<void>(`${API_URL}/poems/${id}`)
      .pipe(catchError(this.toHebrewError('לא ניתן למחוק את השיר')));
  }

  listOrders(): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${API_URL}/orders`)
      .pipe(catchError(this.toHebrewError('לא ניתן לטעון את ההזמנות')));
  }

  getOrder(id: string): Observable<Order> {
    return this.http
      .get<Order>(`${API_URL}/orders/${id}`)
      .pipe(catchError(this.toHebrewError('ההזמנה לא נמצאה')));
  }

  private toHebrewError(fallback: string) {
    return (error: HttpErrorResponse) => {
      if (error.status === 401) {
        return throwError(() => new Error('יש להתחבר מחדש'));
      }
      if (error.status === 409) {
        return throwError(() => new Error('המזהה כבר קיים'));
      }
      const detail = error.error?.detail;
      if (typeof detail === 'string' && detail) {
        return throwError(() => new Error(fallback));
      }
      return throwError(() => new Error(fallback));
    };
  }
}
