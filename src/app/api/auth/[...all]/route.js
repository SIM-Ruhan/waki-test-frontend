import { getAuth } from '@/lib/auth';
export const GET=request=>getAuth().handler(request);
export const POST=GET;
