/* Coopô pour Windows — Outils.cs
   Ce qui sert partout : les fonctions de Windows, le JSON, les réglages gardés sur le PC, le journal, le logo. */
using System;
using System.Collections;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;

namespace Coopo {

/* ---- Les fonctions de Windows ---- */
static class W {
  public const int WM_SIZE=0x05, WM_ACTIVATE=0x06, WM_SETFOCUS=0x07, WM_PAINT=0x0F, WM_CLOSE=0x10, WM_QUERYENDSESSION=0x11, WM_ERASEBKGND=0x14, WM_ENDSESSION=0x16, WM_GETMINMAXINFO=0x24,
    WM_SETICON=0x80, WM_NCCALCSIZE=0x83, WM_NCHITTEST=0x84, WM_MOVE=0x03, WM_MOVING=0x216, WM_DPICHANGED=0x2E0, WM_DESTROY=0x02;
  public const int HTCLIENT=1, HTTOP=12, HTTOPLEFT=13, HTTOPRIGHT=14;
  public const int SW_HIDE=0, SW_SHOWNORMAL=1, SW_SHOWMAXIMIZED=3, SW_SHOW=5, SW_MINIMIZE=6, SW_RESTORE=9;
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left,Top,Right,Bottom; public int L { get { return Right-Left; } } public int H { get { return Bottom-Top; } } }
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X,Y; }
  [StructLayout(LayoutKind.Sequential)] public struct MINMAXINFO { public POINT Reserve,MaxTaille,MaxPlace,MinSuivi,MaxSuivi; }
  [StructLayout(LayoutKind.Sequential)] public struct MARGINS { public int G,D,H,B; }
  [StructLayout(LayoutKind.Sequential)] public struct PAINTSTRUCT { public IntPtr hdc; public bool efface; public RECT zone; public bool r1,r2; [MarshalAs(UnmanagedType.ByValArray,SizeConst=32)] public byte[] r3; }
  [StructLayout(LayoutKind.Sequential)] public struct FLASHWINFO { public uint taille; public IntPtr hwnd; public uint quoi,fois,temps; }
  [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct PROCESSENTRY32 { public uint taille,usage,pid; public IntPtr tas; public uint module,fils,parent; public int priorite; public uint drapeaux; [MarshalAs(UnmanagedType.ByValTStr,SizeConst=260)] public string nom; }
  [StructLayout(LayoutKind.Sequential)] public struct APPBARDATA { public int taille; public IntPtr hwnd; public uint message,bord; public RECT zone; public IntPtr l; }

  [DllImport("user32")] public static extern bool ShowWindow(IntPtr h,int c);
  [DllImport("user32")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32")] public static extern bool IsZoomed(IntPtr h);
  [DllImport("user32")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32")] public static extern bool GetClientRect(IntPtr h,out RECT r);
  [DllImport("user32")] public static extern bool GetWindowRect(IntPtr h,out RECT r);
  [DllImport("user32")] public static extern bool ScreenToClient(IntPtr h,ref POINT p);
  [DllImport("user32")] public static extern bool SetWindowPos(IntPtr h,IntPtr apres,int x,int y,int l,int ht,uint f);
  [DllImport("user32")] public static extern bool InvalidateRect(IntPtr h,IntPtr r,bool efface);
  [DllImport("user32")] public static extern IntPtr BeginPaint(IntPtr h,out PAINTSTRUCT p);
  [DllImport("user32")] public static extern bool EndPaint(IntPtr h,ref PAINTSTRUCT p);
  [DllImport("user32")] public static extern IntPtr SendMessage(IntPtr h,int m,IntPtr w,IntPtr l);
  [DllImport("user32")] public static extern int GetSystemMetricsForDpi(int i,uint dpi);
  [DllImport("user32")] public static extern uint GetDpiForWindow(IntPtr h);
  [DllImport("user32")] public static extern uint GetDpiForSystem();
  [DllImport("user32")] public static extern bool FlashWindowEx(ref FLASHWINFO f);
  [DllImport("user32")] public static extern bool DestroyIcon(IntPtr h);
  [DllImport("dwmapi")] public static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int t);
  [DllImport("dwmapi")] public static extern int DwmFlush();
  [DllImport("shcore")] static extern int GetDpiForMonitor(IntPtr m,int type,out uint x,out uint y);
  [DllImport("user32")] static extern IntPtr MonitorFromPoint(POINT p,uint f);
  [DllImport("user32")] static extern bool SystemParametersInfo(uint a,uint b,out bool v,uint f);
  // l'écran où est la souris : c'est là que s'ouvre une petite fenêtre
  public static float EchelleSouris(){ POINT p; uint x=0, y; GetCursorPos(out p); return (GetDpiForMonitor(MonitorFromPoint(p,2),0,out x,out y)==0&&x>0?x:GetDpiForSystem())/96f; }
  // « Afficher les animations dans Windows » est éteint : rien ne bouge
  public static bool Calme(){ bool v; return SystemParametersInfo(0x1042,0,out v,0)&&!v; }
  [DllImport("dwmapi")] public static extern int DwmExtendFrameIntoClientArea(IntPtr h,ref MARGINS m);
  [DllImport("shell32")] public static extern int SetCurrentProcessExplicitAppUserModelID([MarshalAs(UnmanagedType.LPWStr)] string id);
  [DllImport("shell32")] public static extern IntPtr SHAppBarMessage(uint m,ref APPBARDATA d);
  [DllImport("kernel32",SetLastError=true)] public static extern IntPtr CreateToolhelp32Snapshot(uint f,uint pid);
  [DllImport("kernel32",CharSet=CharSet.Unicode,EntryPoint="Process32FirstW")] public static extern bool Process32First(IntPtr h,ref PROCESSENTRY32 p);
  [DllImport("kernel32",CharSet=CharSet.Unicode,EntryPoint="Process32NextW")] public static extern bool Process32Next(IntPtr h,ref PROCESSENTRY32 p);
  [DllImport("kernel32")] public static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32")] public static extern IntPtr OpenProcess(uint droits,bool herite,uint pid);
  [DllImport("kernel32",CharSet=CharSet.Unicode)] public static extern bool QueryFullProcessImageName(IntPtr h,uint f,StringBuilder s,ref uint n);
  [DllImport("gdi32")] public static extern bool DeleteObject(IntPtr h);

  /* la place de la fenêtre, la bande du haut, la fenêtre qui passe devant */
  [StructLayout(LayoutKind.Sequential)] public struct WINDOWPLACEMENT { public int taille,drapeaux,montre; public POINT min,max; public RECT normale; }
  [DllImport("user32")] public static extern bool GetWindowPlacement(IntPtr h,ref WINDOWPLACEMENT p);
  [DllImport("user32")] public static extern bool SetWindowPlacement(IntPtr h,ref WINDOWPLACEMENT p);
  [DllImport("user32")] public static extern bool SetLayeredWindowAttributes(IntPtr h,uint c,byte a,uint f);
  [DllImport("user32")] public static extern IntPtr LoadCursor(IntPtr m,int id);
  [DllImport("user32")] public static extern IntPtr SetCursor(IntPtr c);
  [DllImport("user32")] public static extern bool ReleaseCapture();
  [DllImport("user32")] public static extern bool GetCursorPos(out POINT p);
  [DllImport("user32",CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h,StringBuilder s,int n);
  public delegate void Evenement(IntPtr h,uint e,IntPtr w,int o,int c,uint fil,uint t);
  [DllImport("user32")] public static extern IntPtr SetWinEventHook(uint a,uint b,IntPtr m,Evenement f,uint pid,uint fil,uint quoi);
  [DllImport("user32")] public static extern bool UnhookWinEvent(IntPtr h);
  [DllImport("user32")] public static extern bool AllowSetForegroundWindow(int pid);
  [DllImport("user32")] public static extern IntPtr PostMessage(IntPtr h,int m,IntPtr w,IntPtr l);
  public static string Classe(IntPtr h){ var s=new StringBuilder(80); GetClassName(h,s,80); return s.ToString(); }

  // Le chemin complet d'un programme ouvert (droit de lecture minimal : la même chose que le Gestionnaire des tâches)
  public static string Chemin(uint pid){ IntPtr h=OpenProcess(0x1000,false,pid); if(h==IntPtr.Zero) return "";
    try{ var s=new StringBuilder(1024); uint n=1024; return QueryFullProcessImageName(h,0,s,ref n)?s.ToString():""; } finally{ CloseHandle(h); } }
  // Les programmes ouverts : leur nom et leur numéro, rien d'autre
  // Les programmes qui ont une vraie fenêtre ouverte (même réduite). Roblox et d'autres restent des jours près de l'heure, sans fenêtre : ce n'est pas jouer.
  delegate bool Chacune(IntPtr h,IntPtr p);
  [DllImport("user32")] static extern bool EnumWindows(Chacune e,IntPtr p);
  [DllImport("user32")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint pid);
  public static HashSet<uint> Fenetres(){ var S=new HashSet<uint>(); Chacune e=(h,p)=>{ RECT r; uint pid; if(IsWindowVisible(h)&&(IsIconic(h)||GetWindowRect(h,out r)&&r.L>=200&&r.H>=150)&&GetWindowThreadProcessId(h,out pid)!=0) S.Add(pid); return true; }; EnumWindows(e,IntPtr.Zero); GC.KeepAlive(e); return S; }
  public static List<KeyValuePair<string,uint>> Programmes(){ var L=new List<KeyValuePair<string,uint>>(256); IntPtr h=CreateToolhelp32Snapshot(2,0); if(h==new IntPtr(-1)) return L;
    try{ var p=new PROCESSENTRY32(); p.taille=(uint)Marshal.SizeOf(typeof(PROCESSENTRY32)); if(Process32First(h,ref p)) do L.Add(new KeyValuePair<string,uint>(p.nom,p.pid)); while(Process32Next(h,ref p)); } finally{ CloseHandle(h); } return L; }
}

/* ---- JSON ---- */
static class Json {
  static JavaScriptSerializer Neuf(){ return new JavaScriptSerializer{ MaxJsonLength=32*1024*1024, RecursionLimit=40 }; }
  public static string Ecrit(object o){ return Neuf().Serialize(o); }
  public static Dictionary<string,object> Lit(string s){ try{ return Neuf().DeserializeObject(s) as Dictionary<string,object>; }catch{ return null; } }
  public static string Texte(this IDictionary<string,object> d,string k,int max=400){ object v; if(d==null||!d.TryGetValue(k,out v)||v==null) return ""; var s=v as string??Convert.ToString(v,CultureInfo.InvariantCulture); return s.Length>max?s.Substring(0,max):s; }
  public static bool Oui(this IDictionary<string,object> d,string k,bool sinon=false){ object v; return d!=null&&d.TryGetValue(k,out v)&&v is bool?(bool)v:sinon; }
  public static long Nombre(this IDictionary<string,object> d,string k,long sinon=0){ object v; if(d==null||!d.TryGetValue(k,out v)||v==null) return sinon; try{ return Convert.ToInt64(v,CultureInfo.InvariantCulture); }catch{ return sinon; } }
  public static double Reel(this IDictionary<string,object> d,string k,double sinon=0){ object v; if(d==null||!d.TryGetValue(k,out v)||v==null) return sinon; try{ return Convert.ToDouble(v,CultureInfo.InvariantCulture); }catch{ return sinon; } }
  public static Dictionary<string,object> Objet(this IDictionary<string,object> d,string k){ object v; return d!=null&&d.TryGetValue(k,out v)?v as Dictionary<string,object>:null; }
  public static List<object> Liste(this IDictionary<string,object> d,string k){ object v; var L=new List<object>(); if(d!=null&&d.TryGetValue(k,out v)&&v is IEnumerable&&!(v is string)) foreach(var x in (IEnumerable)v) L.Add(x); return L; }
}

/* ---- Les dossiers et le temps ---- */
static class Ici {
#if ESSAI
  public static Dictionary<string,object> Essai=Json.Lit(Lire(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"essai.json")))??new Dictionary<string,object>();
#endif
  static string donnees;
  // Où Coopô range ses affaires sur ce PC : la connexion, les réglages, la liste des jeux ajoutés
  public static string Donnees { get { if(donnees!=null) return donnees;
#if ESSAI
      var e=Essai.Texte("donnees"); if(e!="") return donnees=Cree(e);
#endif
      return donnees=Cree(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),Installe.NOM)); } }
  public static string Cree(string d){ Directory.CreateDirectory(d); return d; }
  public static string Lire(string f){ try{ return File.Exists(f)?File.ReadAllText(f,Encoding.UTF8):""; }catch{ return ""; } }
  // Écrit à côté puis remplace : une coupure de courant ne laisse jamais un fichier à moitié écrit
  public static void Ecrire(string f,string t){ var n=f+".neuf"; File.WriteAllText(n,t,new UTF8Encoding(false)); if(File.Exists(f)) File.Replace(n,f,null); else File.Move(n,f); }
  static readonly DateTime D0=new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc);
  public static long Maintenant { get { return (long)(DateTime.UtcNow-D0).TotalMilliseconds; } }
}

/* ---- Le journal : seulement ce que fait l'appli, jamais un message, un pseudo ni un jeton ---- */
static class Journal { static readonly object verrou=new object();
  public static void Note(string t){ try{ lock(verrou){ var f=Path.Combine(Ici.Donnees,"journal.txt"); var i=new FileInfo(f); if(i.Exists&&i.Length>200000){ var v=f+".1"; File.Delete(v); File.Move(f,v); }
      File.AppendAllText(f,DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss",CultureInfo.InvariantCulture)+"  "+t+"\r\n",new UTF8Encoding(false)); } }catch{} }
  public static void Erreur(string ou,Exception e){ Note(ou+" : "+e.GetType().Name+" "+Regex.Replace(e.Message??"",@"\s+"," ")); }
}

/* ---- Les réglages, dans un petit fichier ---- */
sealed class Reglages {
  readonly string f; readonly Dictionary<string,object> d; readonly object verrou=new object();
  public Reglages(){ f=Path.Combine(Ici.Donnees,"reglages.json"); d=Json.Lit(Ici.Lire(f))??new Dictionary<string,object>(); }
  public string Texte(string k,string sinon=""){ lock(verrou){ var s=d.Texte(k,2000); return s==""?sinon:s; } }
  public bool Oui(string k,bool sinon){ lock(verrou) return d.Oui(k,sinon); }
  public double Reel(string k,double sinon){ lock(verrou) return d.Reel(k,sinon); }
  public Dictionary<string,object> Objet(string k){ lock(verrou){ var o=d.Objet(k); return o==null?new Dictionary<string,object>():new Dictionary<string,object>(o); } }
  public List<object> Liste(string k){ lock(verrou) return d.Liste(k); }
  public void Met(string k,object v){ lock(verrou){ if(v==null) d.Remove(k); else d[k]=v; try{ Ici.Ecrire(f,Json.Ecrit(d)); }catch(Exception e){ Journal.Erreur("réglages",e); } } }
}

/* ---- Le logo, dessiné net à toutes les tailles ---- */
static class Logo {
  const string TRACE="M 218.7417 19.1943 C 203.5353 13.5325, 185.6913 15.2392, 173.6353 23.5207 C 167.5507 27.8597, 163.1614 33.0621, 151.8856 49.9924 C 135.9535 73.5875, 134.6741 74.0035, 102.4917 64.5451 C 77.4312 57.3511, 70.4887 56.576, 56.632 59.7764 C 23.0082 67.6146, 1.117 109.1312, 15.8497 137.6134 C 21.7894 149.1256, 30.2827 155.4149, 56.3376 167.6864 C 78.0356 177.9043, 78.7212 179.9168, 69.4138 208.8377 C 62.2207 230.8965, 61.1296 236.3864, 61.9525 246.5611 C 65.1407 288.2389, 123.7862 304.662, 154.3929 272.4497 C 156.7857 269.9052, 163.0651 260.8289, 168.7115 251.849 C 184.8642 226.0718, 186.1936 225.5692, 213.1155 235.3391 C 239.7776 244.959, 248.046 246.0377, 262.6625 242.1212 C 294.5409 233.5062, 313.4107 190.8226, 296.6682 165.2215 C 290.841 156.3146, 284.1896 151.4351, 263.0282 140.4878 C 233.2529 125.26, 233.4493 125.7198, 246.1817 96.4668 C 253.9764 78.5659, 255.981 71.2939, 255.5874 62.1755 C 254.6772 43.7521, 240.6469 27.4534, 218.7417 19.1943 M 183.1581 102.2267 C 181.8885 103.2258, 178.1163 106.3595, 174.7172 109.2468 C 154.9462 125.8912, 141.3628 129.0185, 116.4219 122.8172 C 108.7401 120.9225, 106.8679 120.7653, 105.7081 122.1742 C 104.6349 123.633, 105.2875 124.7026, 111.7683 131.6775 C 129.8154 151.2191, 133.0998 162.9303, 128.1003 190.9898 C 125.5304 205.4409, 126.3964 205.9409, 137.6765 196.4032 C 158.5074 178.5231, 169.3856 175.6815, 197.2817 181.1641 C 211.223 184.017, 212.5426 182.9313, 205.2092 175.2333 C 183.7882 152.9355, 179.9878 140.118, 185.7971 111.2559 C 187.7624 101.6519, 186.9304 99.093, 183.1581 102.2267";
  static GraphicsPath Lis(string trace,Matrix x){ var p=new GraphicsPath(FillMode.Alternate); var n=new List<float>(); PointF ici=PointF.Empty; char c=' ';
    foreach(Match m in Regex.Matches(trace,@"[MC]|-?\d+(?:\.\d+)?")){ if(m.Value=="M"||m.Value=="C"){ c=m.Value[0]; n.Clear(); if(c=='M') p.StartFigure(); continue; }
      n.Add(float.Parse(m.Value,CultureInfo.InvariantCulture)); if(c=='M'&&n.Count==2){ ici=new PointF(n[0],n[1]); n.Clear(); } else if(c=='C'&&n.Count==6){ var b=new PointF(n[4],n[5]); p.AddBezier(ici,new PointF(n[0],n[1]),new PointF(n[2],n[3]),b); ici=b; n.Clear(); } }
    using(x) p.Transform(x); return p; }
  public static GraphicsPath Trace(float cx,float cy,float taille){ float e=taille/313f; return Lis(TRACE,new Matrix(e,0,0,e,cx-156.5f*e,cy-153f*e)); }
  // 0 : le corps ; 1 : l'étoile du milieu. Le zéro est au centre.
  public static GraphicsPath Morceau(int i){ int m=TRACE.IndexOf('M',1); return Lis(i==0?TRACE.Substring(0,m):TRACE.Substring(m),new Matrix(1,0,0,1,-156.5f,-153f)); }
}
}
