// Initial API client; not yet wired into the production UI.
export class SharedWallet {
  constructor(url, key) { this.url=url; this.key=key; this.session=null; }
  async request(path, method='GET', body, token=this.session?.access_token) {
    const headers={apikey:this.key,'Content-Type':'application/json'};
    if(token) headers.Authorization='Bearer '+token;
    if(method==='POST' && path.startsWith('/rest/')) headers.Prefer='return=representation';
    const response=await fetch(this.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    if(!response.ok) throw new Error('Cloud request failed: '+response.status);
    return response.status===204?null:response.json();
  }
  async signIn() { this.session=await this.request('/auth/v1/signup','POST',{},null); return this.session; }
  async refresh() { this.session=await this.request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:this.session.refresh_token},null); return this.session; }
  async createWallet(name,deviceName) {
    const user=this.session.user.id;
    const [wallet]=await this.request('/rest/v1/pulse_wallets','POST',{owner_id:user,name});
    await this.request('/rest/v1/pulse_devices','POST',{wallet_id:wallet.id,user_id:user,device_name:deviceName});
    return wallet;
  }
  async records(walletId) { return this.request('/rest/v1/pulse_records?wallet_id=eq.'+encodeURIComponent(walletId)); }
}
