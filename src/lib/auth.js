import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { organization } from 'better-auth/plugins';
import { nextCookies } from 'better-auth/next-js';
import { mongoClient } from './mongodb';
import { ObjectId } from 'mongodb';
import nodemailer from 'nodemailer';
let instance;
export function getAuth(){
 if(instance)return instance;
 const client=mongoClient(), db=client.db(process.env.MONGODB_DB||'marketing_os');
 async function mail(to,subject,url){
   if(!process.env.SMTP_HOST)throw Error('Configure SMTP for email delivery');
   await nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_PORT==='465',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined}).sendMail({from:process.env.SMTP_FROM,to,subject,text:url});
 }
 const field=(type,defaultValue)=>({type,required:false,input:false,defaultValue});
 instance=betterAuth({appName:'waki-ai',baseURL:process.env.BETTER_AUTH_URL,secret:process.env.BETTER_AUTH_SECRET,database:mongodbAdapter(db,{client}),
 emailAndPassword:{enabled:true,minPasswordLength:8,requireEmailVerification:process.env.REQUIRE_VERIFIED_EMAIL==='true',sendResetPassword:({user,url})=>mail(user.email,'Reset your waki-ai password',url)},
 emailVerification:{sendOnSignUp:process.env.REQUIRE_VERIFIED_EMAIL==='true',sendVerificationEmail:({user,url})=>mail(user.email,'Verify your waki-ai email',url)},
 socialProviders:process.env.CLIENT_ID&&process.env.CLIENT_SECRET?{google:{clientId:process.env.CLIENT_ID,clientSecret:process.env.CLIENT_SECRET}}:{},
 plugins:[organization({sendInvitationEmail:({email,id})=>mail(email,'Join your waki-ai workspace',process.env.BETTER_AUTH_URL+'/invite?id='+encodeURIComponent(id))}),nextCookies()],
 user:{additionalFields:{plan:field('string','user'),role:field('string','user'),isBlocked:field('boolean',false)}},
 databaseHooks:{session:{create:{before:async session=>{
  const id=session.userId; const key=ObjectId.isValid(id)?new ObjectId(id):id;
  const users=db.collection('user');const account=await users.findOne({_id:key});
  if(account?.isBlocked)return false;
  return {data:session};
 },after:async session=>{
  const id=String(session.userId);const key=ObjectId.isValid(id)?new ObjectId(id):id;
  const users=db.collection('user');const account=await users.findOne({_id:key});
  await users.updateOne({_id:key,freeMessagesLeft:{$exists:false}},{$set:{freeMessagesLeft:20,plan:account?.plan==='prepaid'?'prepaid':'user'}});
 }}}}});return instance;
}
export const auth={get api(){return getAuth().api}};
