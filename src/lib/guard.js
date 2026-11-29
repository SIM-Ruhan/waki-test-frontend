import {ObjectId} from 'mongodb';
import {getDb} from './db';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { HttpError } from '@/lib/http';

// For API routes. workspaceId ALWAYS comes from the verified session, never from the request body.
export async function requireWorkspace() {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h });
  if (!session) throw new HttpError(401, 'Not signed in');

  const workspaceId = session.session.activeOrganizationId;
  if (!workspaceId) throw new HttpError(400, 'No active workspace. Create or select one first.');

  let member = null;
  try {
    member = await auth.api.getActiveMember({ headers: h });
  } catch {
    member = null;
  }
  if (session.user.isBlocked) throw new HttpError(403,'Account blocked');
  if (!member) throw new HttpError(403, 'You are not a member of this workspace');

  return { userId: session.user.id, workspaceId: String(workspaceId), role: member.role };
}

// For server components / layouts.
export async function requirePageSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/login');
  if (!session.session.activeOrganizationId) redirect('/onboarding');
  return session;
}

export async function paidWorkspace(){
 const scope=await requireWorkspace(),db=await getDb();
 const ids=id=>ObjectId.isValid(id)?{$in:[new ObjectId(id),String(id)]}:String(id);
 const member=await db.collection('member').findOne({organizationId:ids(scope.workspaceId),role:'owner'},{sort:{createdAt:1,_id:1}});
 const owner=member&&await db.collection('user').findOne({_id:ids(String(member.userId))});
 const available=owner&&((owner.freeMessagesLeft??20)>0||await db.collection('creditLots').findOne({owner:String(owner._id),balancePaisa:{$gte:50},expiresAt:{$gt:new Date()}}));
 if(!available||owner.isBlocked)throw new HttpError(402,'Add a prepaid message pack to continue.');
 return {...scope,plan:owner.plan};
}
