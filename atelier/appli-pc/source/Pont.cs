/* Coopô pour Windows — Pont.cs
   Ce que la page et l'appli se disent. La page demande, l'appli vérifie, puis fait — jamais l'inverse.
   La page ne peut donner ni chemin, ni commande, ni adresse à ouvrir : seulement le numéro d'un jeu que l'appli a trouvé elle-même.
   Seule la page de Coopô est écoutée ; un autre site ne peut rien demander. */
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

namespace Coopo {

sealed partial class Fenetre {
  readonly Google google=new Google(); readonly Queue<long> alertesRecentes=new Queue<long>(); int regarde; bool ecoute;

  // Posé avant tout le reste dans la page : window.COOPO_PC existe seulement dans l'appli. Le site s'en sert pour montrer l'onglet « Jeux », les boutons de la fenêtre…
  static string Marque(){ return "if(window===top&&location.origin==='https://"+Programme.HOTE+"'&&location.pathname.startsWith('/overmate/')){(function(){var w=window.chrome&&chrome.webview;if(!w)return;Object.defineProperty(window,'COOPO_PC',{value:Object.freeze({v:'"+Programme.VERSION+"',essai:"+(Programme.ESSAI?"true":"false")+",dit:function(o){w.postMessage(o);},ecoute:function(f){w.addEventListener('message',function(e){f(e.data);});}})});"
      +(Programme.ESSAI?"try{navigator.serviceWorker.register=function(){return Promise.reject(new Error('essai'));};}catch(e){}":"")   // l'essai ne doit pas garder les fichiers d'une version à l'autre
      +"var n=function(x){w.postMessage({t:'nombre',n:Math.max(0,Math.min(999,Number(x)||0))});return Promise.resolve();};try{navigator.setAppBadge=function(x){return n(x===undefined?1:x);};navigator.clearAppBadge=function(){return n(0);};}catch(e){}})();}"; }

  void Dis(Dictionary<string,object> o){ if(web==null||!ecoute) return; try{ web.PostWebMessageAsJson(Json.Ecrit(o)); }catch(Exception e){ Journal.Erreur("page",e); } }
  static Dictionary<string,object> M(string t,params object[] kv){ var d=new Dictionary<string,object>{ {"t",t} }; for(int i=0;i+1<kv.Length;i+=2) d[(string)kv[i]]=kv[i+1]; return d; }

  public void Branche(){ jeux.Change+=()=>Dans(()=>Dis(Liste())); jeux.Partie+=()=>Dans(()=>{ Dis(Joue()); Voir(); }); google.Recu=j=>Dans(()=>{ Dis(M("google","jeton",j)); Montre(); }); google.Rate=e=>Dans(()=>Dis(M("google","erreur",e)));
    alertes.Clic=(quoi,va)=>{ if(quoi!="refuse") Montre(); Dis(M("alerte","quoi",quoi,"va",va)); }; Maj.Prete+=v=>Dans(()=>Dis(M("maj","v",v))); jeux.Cherche().ContinueWith(x=>jeux.Regarde()); }
  // toutes les 10 secondes : un jeu s'est-il ouvert ou fermé ?
  void Veille(){ if(System.Threading.Interlocked.Exchange(ref regarde,1)==1) return; Task.Run(()=>{ try{ jeux.Regarde(); }catch(Exception e){ Journal.Erreur("jeu en cours",e); } finally{ System.Threading.Interlocked.Exchange(ref regarde,0); } }); }
  Dictionary<string,object> Liste(){ return M("jeux","pret",jeux.Pret,"liste",jeux.Pour(),"caches",jeux.Caches); }
  Dictionary<string,object> Joue(){ return M("joue","id",jeux.EnCours,"depuis",jeux.Depuis); }

  async void Recoit(object a,CoreWebView2WebMessageReceivedEventArgs e){ if(!ChezNous(e.Source)) return; Dictionary<string,object> o; try{ var s=e.WebMessageAsJson; if(s.Length>600000) return; o=Json.Lit(s); }catch{ return; } if(o==null) return; string quoi=o.Texte("a",20), id=o.Texte("id",60);
    try{ switch(o.Texte("t",20)){
        case "pret": ecoute=true; Decouvre(); Dis(M("etat","version",Programme.VERSION,"max",W.IsZoomed(Handle),"actif",W.GetForegroundWindow()==Handle,"options",new Dictionary<string,object>{ {"demarrage",Demarrage.Oui},{"reste",R.Oui("reste",true)} },"coupees",alertes.Coupees(),"maj",Maj.Version,"boutons",boutonsPage)); Dis(Liste()); Dis(Joue()); break;
        case "couleur": { System.Drawing.Color x, y; if(!Lis(o.Texte("fond",7),out x)) break; if(!Lis(o.Texte("texte",7),out y)) y=System.Drawing.Color.Empty; if(x!=fond||y!=encre){ if(x!=fond) R.Met("fond",o.Texte("fond",7)); fond=x; encre=y; Teinte(); } break; }
        case "jeux": if(quoi=="liste") await jeux.Cherche(); else if(quoi=="ouvre"){ var r=jeux.Ouvre(id); Dis(M("ouvert","id",id,"erreur",r)); if(r=="") for(int i=0;i<12;i++){ await Task.Delay(i<6?1500:4000); Veille(); if(jeux.EnCours==id||fini) break; } }
          else if(quoi=="ajoute") Ajoute(); else if(quoi=="retire"){ jeux.Retire(id); Dis(Liste()); } else if(quoi=="remontre"){ jeux.Remontre(); Dis(Liste()); } else if(quoi=="icone"){ var im=await Task.Run(()=>jeux.Icone(id)); Dis(M("icone","id",id,"src",im)); } break;
        case "nombre": alertes.Nombre((int)o.Nombre("n")); alertes.Barre(Handle); break;
        case "alerte": { var t=Ici.Maintenant; while(alertesRecentes.Count>0&&t-alertesRecentes.Peek()>10000) alertesRecentes.Dequeue(); if(alertesRecentes.Count>=8) break; alertesRecentes.Enqueue(t); var va=o.Texte("va",160); var al=new Alerte{ Titre=o.Texte("titre",80), Texte=o.Texte("texte",240), Cle=o.Texte("cle",120), Va=Regex.IsMatch(va,@"^#/[A-Za-z0-9/_:.\-]*$")?va:"#/accueil", Image=o.Texte("image",400000), Appel=o.Oui("appel") }; alertes.Montre(al); if(al.Appel||o.Oui("clignote")) Clignote(); break; }
        case "range": if(quoi=="tout") alertes.RangeTout(); else alertes.Range(o.Texte("cle",120)); break;
        case "google": if(quoi=="ouvre") google.Demarre(true); else google.Arrete(); break;
        case "option": if(quoi=="demarrage") Demarrage.Met(o.Oui("v")); else if(quoi=="reste") R.Met("reste",o.Oui("v")); alertes.Demarrage.Checked=Demarrage.Oui; break;
        case "appel": enAppel=o.Oui("oui"); Voir(); break;
        case "maj": if(Maj.Installe()) Ferme(); else Dis(M("maj","erreur",true)); break;
        case "quitte": Ferme(); break;
        case "fini": if(adieu!=null) adieu.TrySetResult(true); break; } }
    catch(Exception x){ Journal.Erreur("demande de la page",x); } }
  void Clignote(){ if(W.GetForegroundWindow()==Handle||!W.IsWindowVisible(Handle)) return; var f=new W.FLASHWINFO{ hwnd=Handle, quoi=2|12, fois=5 }; f.taille=(uint)System.Runtime.InteropServices.Marshal.SizeOf(f); W.FlashWindowEx(ref f); }
  // « Ajouter un jeu » : la fenêtre « Ouvrir » de Windows. C'est le joueur qui choisit, la page ne sait que le nom.
  void Ajoute(){ using(var d=new OpenFileDialog{ Title="Choisis ton jeu", Filter="Jeux et raccourcis (*.exe, *.lnk, *.url)|*.exe;*.lnk;*.url", CheckFileExists=true, DereferenceLinks=false }){ foreach(var p in new[]{ Environment.SpecialFolder.DesktopDirectory, Environment.SpecialFolder.Programs }){ var x=Environment.GetFolderPath(p); if(Directory.Exists(x)){ d.InitialDirectory=x; break; } }
      if(d.ShowDialog(this)!=DialogResult.OK) return; var j=jeux.Ajoute(d.FileName); if(j==null) Dis(M("ajoute","erreur","Ce fichier n'est pas un jeu que Windows sait ouvrir.")); else { Dis(Liste()); Dis(M("ajoute","id",j.Id)); } } }

#if ESSAI
  // L'essai privé : la nouvelle version du site est lue dans un dossier du PC, à la même adresse que le vrai. Rien n'est en ligne.
  void Essai(){ var d=Ici.Essai.Texte("site",1000); if(d=="") return; if(!Path.IsPathRooted(d)) d=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,d); web.SetVirtualHostNameToFolderMapping(Programme.HOTE,d,CoreWebView2HostResourceAccessKind.Allow); }
  static string Plus(){ var p=Ici.Essai.Nombre("port"); return (p>1024?" --remote-debugging-port="+p:"")+(Ici.Essai.Oui("fauxmicro")?" --use-fake-device-for-media-stream":""); }   // pour mes vérifications : piloter la page depuis tests/
#else
  static string Plus(){ return ""; }
#endif
}
}
