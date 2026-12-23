"""Loopback-only launcher. No live credentials or remote calls needed in demo mode."""
import os,threading,webbrowser,time,urllib.request
import uvicorn,sys
def open_when_ready(server):
    url='http://127.0.0.1:8010'
    for _ in range(60):
        if server.started:
            try:
                with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(url+'/api/health',timeout=1) as response:
                    if response.status==200:
                        webbrowser.open(url+'/studio/'+('?adult-lab' if os.getenv('LUMA_VERTEX_KEY') else ''))
                        return
            except OSError:
                pass
        time.sleep(.5)
if __name__=='__main__':
    lab_key = os.environ.pop('LUMA_VERTEX_KEY', '') if '--google-lab' in sys.argv else ''
    os.environ.update(LLM_PROVIDER='fallback',EMBEDDING_PROVIDER='scikit',DISABLE_UPLOAD='1',DEBUG='False',OPENAI_API_KEY='')
    os.environ.update(LUMA_ADULT_LAB='0', LUMA_VERTEX_KEY='')
    if '--google-lab' in sys.argv:
        os.environ['LUMA_ADULT_PASSWORD']=''
    elif os.getenv('LUMA_LOCAL_HELP') == '1':
        os.environ.update(GEMINI_API_KEY='', LUMA_ADULT_PASSWORD='')
    if os.getenv('LUMA_LOCAL_HELP') != '1' or '--google-lab' in sys.argv:
        os.environ['OLLAMA_BASE_URL']=''
    if '--google-lab' in sys.argv:
        os.environ['LUMA_LOCAL_HELP']='0'
        from dotenv import load_dotenv
        from pathlib import Path
        load_dotenv(Path(__file__).with_name('.env'), override=False)
        if os.getenv('GEMINI_API_KEY','').strip() and not lab_key:
            os.environ['LUMA_ADULT_LAB']='1'
            print('Private adult lab. Unmatched typed questions go to Gemini. Use fictional questions only.')
        else:
            from google_lab import configure
            configure(lab_key)
    server=uvicorn.Server(uvicorn.Config('backend.app.main:app',host='127.0.0.1',port=8010,proxy_headers=False,access_log=False))
    threading.Thread(target=open_when_ready,args=(server,),daemon=True).start()
    server.run()
