import { MongoClient } from 'mongodb';
export function mongoClient(){
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI');
  return globalThis.wakiClient ||= new MongoClient(process.env.MONGODB_URI,{maxPoolSize:8,serverSelectionTimeoutMS:6000});
}
export default {then(resolve,reject){return mongoClient().connect().then(resolve,reject)}};
