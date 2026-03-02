import { AddToCartPayload, CartSummary, CheckoutSessionPayload, CheckoutSessionResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
const ADD_TO_CART_PATH = import.meta.env.VITE_ADD_TO_CART_PATH ?? '/api/cart/items';
const CHECKOUT_PATH = import.meta.env.VITE_CHECKOUT_PATH ?? '/api/checkout/session';

const buildUrl = (path: string): string => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  return `${API_BASE_URL}${path}`;
};

const getErrorMessage = async (response: Response): Promise<string> => {
  try {
    const data = await response.json();
    if (typeof data?.message === 'string' && data.message) {
      return data.message;
    }
  } catch (error) {
    // Ignore JSON parse errors and fall through to the generic message.
  }

  return `Request failed with status ${response.status}`;
};

async function requestJson<TResponse>(path: string, init: RequestInit): Promise<TResponse> {
  const response = await fetch(buildUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {})
    },
    credentials: 'include'
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<TResponse>;
}

export const addToCart = (payload: AddToCartPayload): Promise<CartSummary> =>
  requestJson<CartSummary>(ADD_TO_CART_PATH, {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const createCheckoutSession = (
  payload: CheckoutSessionPayload = {}
): Promise<CheckoutSessionResponse> =>
  requestJson<CheckoutSessionResponse>(CHECKOUT_PATH, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
