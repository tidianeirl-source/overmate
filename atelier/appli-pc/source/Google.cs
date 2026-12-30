/* Coopô pour Windows — Google.cs
   « Continuer avec Google ». Google refuse les connexions faites dans la fenêtre d'une appli : il faut un vrai navigateur.
   L'appli ouvre donc le navigateur du joueur sur une petite page servie par elle-même, sur ce PC seulement (http://localhost).
   Le joueur choisit son compte chez Google ; Google rend un jeton à cette page, qui le rend à l'appli. Rien ne passe par un autre serveur.
   Google n'accepte que les adresses inscrites pour Coopô. http://localhost:5000 et http://localhost (la porte 80) le sont depuis la création du projet Firebase.
   Sur une autre porte, le bouton s'affiche bien, mais Google refuse ensuite le compte (« origin_mismatch »). « node google.js » le lui redemande.
   La page est derrière une adresse secrète, tirée au hasard à chaque fois, valable cinq minutes et une seule fois. Le jeton n'est jamais écrit nulle part. */
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace Coopo {

sealed class Google {
  const string CLIENT="632209817465-73gio4irjdf2qeap3t50p2fd2f93g4tb.apps.googleusercontent.com";   // le même numéro public que sur le site (js/connexion.js)
  static readonly int[] PORTES={5000,80};   // jamais une autre : voir plus haut
  CancellationTokenSource fin; public string Adresse="";
  public Action<string> Recu; public Action<string> Rate;
  static string Hasard(){ var o=new byte[24]; using(var r=RandomNumberGenerator.Create()) r.GetBytes(o); return Convert.ToBase64String(o).Replace('+','-').Replace('/','_'); }

  static string Hote(int port){ return port==80?"localhost":"localhost:"+port; }

  // Prend une porte des deux côtés de ce PC (127.0.0.1 et ::1), sinon le navigateur pourrait tomber sur un autre programme. Rien si elle est déjà prise.
  static List<TcpListener> Prend(int port){ var L=new List<TcpListener>(); try{ if(IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners().Any(x=>x.Port==port&&(IPAddress.IsLoopback(x.Address)||x.Address.Equals(IPAddress.Any)||x.Address.Equals(IPAddress.IPv6Any)))) return L; }catch{}
    foreach(var a in new[]{IPAddress.Loopback,IPAddress.IPv6Loopback}) try{ var t=new TcpListener(a,port){ ExclusiveAddressUse=true }; t.Start(8); L.Add(t); }
      catch(SocketException e){ if(L.Count>0&&(e.SocketErrorCode==SocketError.AddressFamilyNotSupported||e.SocketErrorCode==SocketError.AddressNotAvailable)) break; foreach(var t in L) t.Stop(); L.Clear(); break; }   // un PC sans IPv6 : 127.0.0.1 suffit
    return L; }

  public void Demarre(bool montre){ Arrete(); int port=0; var L=new List<TcpListener>(); foreach(var p in PORTES){ L=Prend(p); if(L.Count>0){ port=p; break; } }
    if(port==0){ Journal.Note("connexion Google : les deux portes sont prises"); Rate("Un autre programme de ton PC bloque la connexion avec Google. Ferme-le, ou connecte-toi avec ton e-mail."); return; }
    var cle=Hasard(); var moi=fin=new CancellationTokenSource(TimeSpan.FromMinutes(5)); var f=moi.Token; var fait=new bool[1]; Adresse="http://"+Hote(port)+"/"+cle;
    f.Register(()=>{ foreach(var t in L) try{ t.Stop(); }catch{} if(fin==moi&&!fait[0]){ fin=null; Adresse=""; Rate("annule"); } });   // cinq minutes sans réponse : le bouton revient dans Coopô
    foreach(var t in L){ var e=t; Task.Run(()=>Sert(e,port,cle,f,fait)); }
#if ESSAI
    if(Ici.Essai.Oui("sansnavigateur")){ File.WriteAllText(Path.Combine(Ici.Donnees,"google.txt"),Adresse); return; }   // mes vérifications jouent le rôle du navigateur
#endif
    if(montre) using(Process.Start(new ProcessStartInfo(Adresse){ UseShellExecute=true })){} }
  public void Arrete(){ var x=fin; fin=null; Adresse=""; if(x!=null) x.Cancel(); }

  async Task Sert(TcpListener t,int port,string cle,CancellationToken f,bool[] fait){
    while(!f.IsCancellationRequested){ TcpClient c; try{ c=await t.AcceptTcpClientAsync(); }catch{ break; } var _=Task.Run(async()=>{ using(c) try{ c.ReceiveTimeout=c.SendTimeout=8000; var jeton=await Repond(c.GetStream(),port,cle,f); if(jeton!=null&&!fait[0]&&!f.IsCancellationRequested){ fait[0]=true; Recu(jeton); await Task.Delay(1500); if(!f.IsCancellationRequested) Arrete(); } }catch(Exception e){ if(!f.IsCancellationRequested) Journal.Note("connexion Google : "+e.GetType().Name); } }); } }

  // Une demande du navigateur. Rend le jeton quand la page le donne, sinon rien.
  static async Task<string> Repond(NetworkStream s,int port,string cle,CancellationToken f){ var m=new MemoryStream(); var b=new byte[8192]; int tete=-1, attendu=0;
    var limite=Task.Delay(8000); while(true){ var lit=s.ReadAsync(b,0,b.Length); if(await Task.WhenAny(lit,limite)==limite) return null; int n=await lit; if(n<=0) break; m.Write(b,0,n); if(m.Length>20000) return null; if(tete<0){ var q=Encoding.ASCII.GetString(m.GetBuffer(),0,(int)m.Length); int i=q.IndexOf("\r\n\r\n",StringComparison.Ordinal); if(i<0) continue; tete=i+4; var l=Regex.Match(q.Substring(0,i),@"^content-length:\s*(\d{1,6})\s*$",RegexOptions.IgnoreCase|RegexOptions.Multiline); attendu=l.Success?int.Parse(l.Groups[1].Value):0; } if(m.Length>=tete+attendu) break; }
    if(tete<0) return null; var h=Encoding.ASCII.GetString(m.GetBuffer(),0,tete); var ligne=h.Substring(0,h.IndexOf('\r')); string hote=Tete(h,"host"), origine=Tete(h,"origin"), ici=Hote(port);
    if(hote!=ici){ await Ecrit(s,"403 Forbidden","text/plain","Non."); return null; }   // un autre site ne peut pas se faire passer pour cette page
    if(ligne=="GET /"+cle+" HTTP/1.1"){ await Ecrit(s,"200 OK","text/html",Page(cle)); return null; }
    if(ligne=="POST /"+cle+" HTTP/1.1"&&origine=="http://"+ici){ var j=Encoding.ASCII.GetString(m.GetBuffer(),tete,Math.Min(attendu,(int)m.Length-tete)); bool bon=Bon(j); await Ecrit(s,bon?"200 OK":"400 Bad Request","text/plain",bon?"ok":"non"); return bon?j:null; }
    await Ecrit(s,"404 Not Found","text/plain","Rien ici."); return null; }
  static string Tete(string h,string nom){ var m=Regex.Match(h,"^"+nom+@":[ \t]*([^\r\n]*?)[ \t]*\r?$",RegexOptions.IgnoreCase|RegexOptions.Multiline); return m.Success?m.Groups[1].Value:""; }
  // Un jeton de Google, pour Coopô, encore valable. Firebase vérifie ensuite sa signature.
  static bool Bon(string j){ if(j.Length>6000||!Regex.IsMatch(j,@"^[\w-]+\.[\w-]+\.[\w-]+$")) return false; try{ var p=j.Split('.')[1].Replace('-','+').Replace('_','/'); p+=new string('=',(4-p.Length%4)%4); var o=Json.Lit(Encoding.UTF8.GetString(Convert.FromBase64String(p))); return o!=null&&o.Texte("aud")==CLIENT&&(o.Texte("iss")=="https://accounts.google.com"||o.Texte("iss")=="accounts.google.com")&&o.Nombre("exp")*1000>Ici.Maintenant-60000; }catch{ return false; } }
  static async Task Ecrit(NetworkStream s,string code,string type,string corps){ var c=Encoding.UTF8.GetBytes(corps); var t=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+"\r\nContent-Type: "+type+"; charset=utf-8\r\nContent-Length: "+c.Length+"\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer-when-downgrade\r\nCross-Origin-Opener-Policy: same-origin-allow-popups\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\n"
      +"Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline' https://accounts.google.com/gsi/client; style-src 'unsafe-inline' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; img-src data:; form-action 'none'; base-uri 'none'\r\nConnection: close\r\n\r\n"); await s.WriteAsync(t,0,t.Length); await s.WriteAsync(c,0,c.Length); await s.FlushAsync(); }

  static string Page(string cle){ string p; using(var r=new StreamReader(typeof(Google).Assembly.GetManifestResourceStream("google.html"),Encoding.UTF8)) p=r.ReadToEnd(); return p.Replace("%CLIENT%",CLIENT).Replace("%CLE%",cle); }
}
}
