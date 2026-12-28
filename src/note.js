// PrivatePay Note — commitment / nullifier logic (browser + Node, no deps)
// Denomination buckets hide exact amount; secret lives only in URL fragment.
export const DENOMINATIONS = [0.01, 0.1, 1]; // BNB buckets
export function bucketFor(amount){ for(const d of DENOMINATIONS) if(amount<=d) return d; throw new Error('amount exceeds max bucket 1 BNB'); }
export function randomSecret(){ const a=new Uint8Array(32); (globalThis.crypto).getRandomValues(a); return [...a].map(b=>b.toString(16).padStart(2,'0')).join(''); }
async function sha256hex(s){ const buf=await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join(''); }
export async function commitment(secret, bucket, recipient){ return sha256hex(`commit:${secret}:${bucket}:${recipient.toLowerCase()}`); }
export async function nullifier(secret){ return sha256hex(`nullifier:${secret}`); }
export async function createNote(amount, recipient){
  if(!(amount>0)) throw new Error('amount must be > 0');
  if(!/^0x[0-9a-fA-F]{40}$/.test(recipient)) throw new Error('invalid recipient address');
  const bucket=bucketFor(amount), secret=randomSecret();
  return {secret, bucket, recipient, commitment:await commitment(secret,bucket,recipient), nullifier:await nullifier(secret)};
}
export async function verifyClaim(note, claimedBucket, claimedRecipient){
  return (await commitment(note.secret, claimedBucket, claimedRecipient))===note.commitment;
}
export function shareLink(base, note){ return `${base}#secret=${note.secret}&bucket=${note.bucket}&to=${note.recipient}`; }
export function parseLink(hash){ const p=new URLSearchParams(hash.replace(/^#/,'')); const secret=p.get('secret'),bucket=Number(p.get('bucket')),to=p.get('to');
  if(!secret||!DENOMINATIONS.includes(bucket)||!/^0x[0-9a-fA-F]{40}$/.test(to||'')) throw new Error('invalid payment link');
  return {secret,bucket,recipient:to}; }
