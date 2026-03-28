import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Clock, 
  ArrowRight, 
  ArrowLeft, 
  Shield, 
  Layers, 
  Terminal, 
  Activity, 
  Zap, 
  Lock, 
  Globe,
  Server,
  Box,
  Cpu,
  Download,
  HelpCircle,
  ChevronDown,
  Monitor
} from 'lucide-react';

export const downloadScript = (type: 'mac-linux-launcher' | 'python-proxy' | 'windows-launcher' | 'windows-exe-builder' | 'python-gui') => {
  let content = '';
  let filename = '';

  if (type === 'mac-linux-launcher') {
    content = `#!/bin/bash
echo "==================================================="
echo "      AFT-ORE TEMPORAL VPN LAUNCHER (MAC/LINUX)"
echo "==================================================="
echo ""

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] python3 could not be found. Please install Python 3."
    exit 1
fi

# Check if mitmproxy is installed
echo "[*] Checking dependencies..."
if ! python3 -c "import mitmproxy" &> /dev/null; then
    echo "[*] Installing mitmproxy (this might take a minute)..."
    python3 -m pip install mitmproxy
fi

# Find the GUI script
GUI_FILE=""
if [ -f "aft-ore-gui.py" ]; then
    GUI_FILE="aft-ore-gui.py"
else
    for f in aft-ore-gui*.py; do
        if [ -f "$f" ]; then
            GUI_FILE="$f"
            break
        fi
    done
fi

if [ -z "$GUI_FILE" ]; then
    echo "[ERROR] aft-ore-gui.py not found in this folder!"
    echo "Please download the 'Python GUI (Desktop App)' and place it next to this script."
    exit 1
fi

echo "[*] Starting Aft-Ore Desktop App ($GUI_FILE)..."
python3 "$GUI_FILE"

if [ $? -ne 0 ]; then
    echo ""
    echo "[ERROR] The application closed with an error. Please read the error message above."
fi
`;
    filename = 'start-aft-ore.sh';
  } else if (type === 'python-proxy') {
    content = `"""
aft-ore-proxy.py
REAL Network-Level Time Virtualization (HTTP/HTTPS Timestamp Rewriter + JS Injector)

HOW TO USE:
1. Install mitmproxy: 
   pip install mitmproxy
2. Run the proxy script with your desired shift in seconds:
   AFT_ORE_SHIFT_SECONDS=2592000 mitmdump -s aft-ore-proxy.py
3. Configure your system or browser to use localhost:8080 as a proxy.
   (Note: You will need to install the mitmproxy CA certificate on your device 
   to intercept HTTPS traffic. Visit http://mitm.it while connected to the proxy).
"""

from mitmproxy import http
from email.utils import parsedate_to_datetime, format_datetime
from datetime import timedelta
import os
import re

class AftOreProxy:
    def __init__(self):
        # Default to 30 days into the future if not specified
        self.shift_seconds = int(os.getenv("AFT_ORE_SHIFT_SECONDS", "2592000"))
        self.shift_ms = self.shift_seconds * 1000
        print(f"[*] Aft-Ore Network Proxy Initialized.")
        print(f"[*] Shifting HTTP timestamps and JavaScript Date by {self.shift_seconds} seconds.")

    def response(self, flow: http.HTTPFlow):
        # 1. Rewrite HTTP Headers
        headers_to_shift = ["Date", "Last-Modified", "Expires"]
        
        for header in headers_to_shift:
            if header in flow.response.headers:
                try:
                    # Parse the original HTTP date
                    orig_date = parsedate_to_datetime(flow.response.headers[header])
                    
                    # Apply the temporal shift
                    shifted_date = orig_date + timedelta(seconds=self.shift_seconds)
                    
                    # Rewrite the header in the response
                    flow.response.headers[header] = format_datetime(shifted_date)
                    print(f"[+] Rewrote {header}: {flow.response.headers[header]}")
                except Exception as e:
                    # Ignore parsing errors for malformed dates
                    pass

        # 2. Inject JavaScript to spoof client-side Date.now()
        content_type = flow.response.headers.get("Content-Type", "")
        if "text/html" in content_type and flow.response.content:
            # 3. Strip Content-Security-Policy to allow our inline script to run
            if "Content-Security-Policy" in flow.response.headers:
                del flow.response.headers["Content-Security-Policy"]
                print("[+] Stripped Content-Security-Policy header to allow JS injection.")

            js_injection = f"""
            <script>
            (function() {{
                const _Date = Date;
                const shiftMs = {self.shift_ms};
                globalThis.Date = new Proxy(_Date, {{
                    construct(target, args) {{
                        if (args.length === 0) return new target(new target().getTime() + shiftMs);
                        return new target(...args);
                    }},
                    apply(target, thisArg, args) {{
                        return new target().getTime() + shiftMs;
                    }}
                }});
                globalThis.Date.now = function() {{ return _Date.now() + shiftMs; }};
            }})();
            </script>
            """
            try:
                html = flow.response.get_text()
                if html:
                    if "<head>" in html.lower():
                        html = re.sub(r'(<head[^>]*>)', r'\\1' + js_injection, html, count=1, flags=re.IGNORECASE)
                    else:
                        html = js_injection + html
                    flow.response.set_text(html)
                    print(f"[+] Injected JavaScript Date spoofing into HTML response.")
            except Exception as e:
                print(f"[-] Failed to inject JS: {e}")

addons = [AftOreProxy()]
`;
    filename = 'aft-ore-proxy.py';
  } else if (type === 'windows-launcher') {
    content = `@echo off
title Aft-Ore Temporal Proxy Launcher
color 0B

echo ===================================================
echo       AFT-ORE TEMPORAL VPN LAUNCHER
echo ===================================================
echo.

:: Check if Python is installed and functional (bypasses Windows Store alias false positives)
python -c "import sys; sys.exit(0)" >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed, not in your PATH, or blocked by Windows Store.
    echo Please install Python from python.org and check "Add Python to PATH" during install.
    pause
    exit /b
)

:: Check if mitmproxy is installed
echo [*] Checking dependencies...
python -m pip show mitmproxy >nul 2>&1
if %errorlevel% neq 0 (
    echo [*] Installing mitmproxy (this might take a minute)...
    python -m pip install --proxy="" mitmproxy
)

:: Find the GUI script (handles cases where browser renames it to aft-ore-gui (1).py)
set "GUI_FILE="
if exist "aft-ore-gui.py" (
    set "GUI_FILE=aft-ore-gui.py"
) else (
    for %%f in (aft-ore-gui*.py) do (
        set "GUI_FILE=%%f"
        goto :found
    )
)

:found
if "%GUI_FILE%"=="" (
    echo [ERROR] aft-ore-gui.py not found in this folder!
    echo Please download the "Python GUI (Desktop App)" and place it next to this .bat file.
    pause
    exit /b
)

echo [*] Starting Aft-Ore Desktop App (%GUI_FILE%)...
python "%GUI_FILE%"

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] The application closed with an error. Please read the error message above.
    pause
)
exit`;
    filename = 'Start-Aft-Ore.bat';
  } else if (type === 'windows-exe-builder') {
    content = `@echo off
title Build Aft-Ore EXE
color 0B

echo ===================================================
echo       AFT-ORE EXE BUILDER
echo ===================================================
echo.

:: Check if Python is installed and functional
python -c "import sys; sys.exit(0)" >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed, not in your PATH, or blocked by Windows Store.
    echo Please install Python from python.org and check "Add Python to PATH".
    pause
    exit /b
)

echo [*] Installing PyInstaller...
python -m pip install --proxy="" pyinstaller

set "GUI_FILE="
if exist "aft-ore-gui.py" (
    set "GUI_FILE=aft-ore-gui.py"
) else (
    for %%f in (aft-ore-gui*.py) do (
        set "GUI_FILE=%%f"
        goto :found
    )
)

:found
if "%GUI_FILE%"=="" (
    echo [ERROR] aft-ore-gui.py not found! Please download it first.
    pause
    exit /b
)

echo [*] Building EXE from %GUI_FILE%...
python -m PyInstaller --onefile --noconsole "%GUI_FILE%"

if %errorlevel% neq 0 (
    echo [ERROR] Build failed.
    pause
    exit /b
)

echo.
echo [SUCCESS] Your EXE has been built!
echo You can find it in the "dist" folder.
pause
exit`;
    filename = 'Build-Aft-Ore-EXE.bat';
  } else if (type === 'python-gui') {
    content = `import tkinter as tk
from tkinter import scrolledtext, messagebox, filedialog
import subprocess
import threading
import os
import sys
import winreg
import ctypes
from ctypes import wintypes
import struct
import datetime

PROXY_SCRIPT = """
from mitmproxy import http
from email.utils import parsedate_to_datetime, format_datetime
from datetime import timedelta
import os
import re

class AftOreProxy:
    def __init__(self):
        self.shift_seconds = int(os.getenv("AFT_ORE_SHIFT_SECONDS", "2592000"))
        self.shift_ms = self.shift_seconds * 1000
        print(f"[*] Aft-Ore Network Proxy Initialized.")
        print(f"[*] Shifting HTTP timestamps and JavaScript Date by {self.shift_seconds} seconds.")

    def request(self, flow: http.HTTPFlow):
        # Prevent brotli/zstd compression issues which can truncate HTML and break components
        if "Accept-Encoding" in flow.request.headers:
            flow.request.headers["Accept-Encoding"] = "gzip, deflate"

    def responseheaders(self, flow: http.HTTPFlow):
        # AI Chatbots use SSE (Server-Sent Events) or ndjson for streaming responses.
        # We MUST stream these, otherwise mitmproxy buffers the whole response and breaks the chat.
        content_type = flow.response.headers.get("Content-Type", "").lower()
        if "text/event-stream" in content_type or "application/x-ndjson" in content_type or "application/jsonl" in content_type:
            flow.response.stream = True

    def response(self, flow: http.HTTPFlow):
        headers_to_shift = ["Date", "Last-Modified", "Expires"]
        for header in headers_to_shift:
            if header in flow.response.headers:
                try:
                    orig_date = parsedate_to_datetime(flow.response.headers[header])
                    shifted_date = orig_date + timedelta(seconds=self.shift_seconds)
                    flow.response.headers[header] = format_datetime(shifted_date)
                except Exception:
                    pass

        # Remove security headers that might block our injected script
        # We MUST NOT remove COEP/COOP as it breaks WebAssembly SharedArrayBuffer used by AI sites
        headers_to_remove = [
            "Content-Security-Policy",
            "Content-Security-Policy-Report-Only",
            "Strict-Transport-Security"
        ]
        for h in headers_to_remove:
            if h in flow.response.headers:
                del flow.response.headers[h]

        content_type = flow.response.headers.get("Content-Type", "")
        if "text/html" in content_type and flow.response.content:

            js_injection = f'''
            <script>
            (function() {{
                const _Date = Date;
                const shiftMs = {self.shift_ms};
                
                function MockDate(...args) {{
                    if (new.target) {{
                        if (args.length === 0) return new _Date(_Date.now() + shiftMs);
                        return new _Date(...args);
                    }}
                    return new _Date(_Date.now() + shiftMs).toString();
                }}
                
                MockDate.prototype = _Date.prototype;
                Object.setPrototypeOf(MockDate, _Date);
                
                MockDate.now = function() {{ return _Date.now() + shiftMs; }};
                MockDate.parse = _Date.parse;
                MockDate.UTC = _Date.UTC;
                
                globalThis.Date = MockDate;
            }})();
            </script>
            '''
            try:
                html = flow.response.get_text()
                if html:
                    if "<head>" in html.lower():
                        html = re.sub(r'(<head[^>]*>)', r'\\1' + js_injection, html, count=1, flags=re.IGNORECASE)
                    else:
                        html = js_injection + html
                    flow.response.set_text(html)
            except Exception:
                pass

addons = [AftOreProxy()]
"""

def set_windows_proxy(enable, server="127.0.0.1:8080"):
    try:
        key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r'Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings', 0, winreg.KEY_ALL_ACCESS)
        winreg.SetValueEx(key, 'ProxyEnable', 0, winreg.REG_DWORD, 1 if enable else 0)
        if enable:
            winreg.SetValueEx(key, 'ProxyServer', 0, winreg.REG_SZ, server)
            winreg.SetValueEx(key, 'ProxyOverride', 0, winreg.REG_SZ, "<local>;localhost;127.*;10.*;172.16.*;192.168.*")
        winreg.CloseKey(key)
        
        internet_set_option = ctypes.windll.wininet.InternetSetOptionW
        internet_set_option(0, 39, 0, 0)
        internet_set_option(0, 37, 0, 0)
    except Exception as e:
        print(f"Proxy toggle failed: {e}")

class SYSTEMTIME(ctypes.Structure):
    _fields_ = [("wYear", wintypes.WORD), ("wMonth", wintypes.WORD),
                ("wDayOfWeek", wintypes.WORD), ("wDay", wintypes.WORD),
                ("wHour", wintypes.WORD), ("wMinute", wintypes.WORD),
                ("wSecond", wintypes.WORD), ("wMilliseconds", wintypes.WORD)]

class ProcessTimeHooker:
    def __init__(self, shift_seconds):
        self.shift_seconds = shift_seconds
        self.kernel32 = ctypes.windll.kernel32
        self.hooks = []
        self.is_64bits = sys.maxsize > 2**32
        
        self.GetLocalTime_type = ctypes.WINFUNCTYPE(None, ctypes.POINTER(SYSTEMTIME))
        self.GetLocalTime_cb = self.GetLocalTime_type(self.hooked_GetLocalTime)
        
        self.GetSystemTime_type = ctypes.WINFUNCTYPE(None, ctypes.POINTER(SYSTEMTIME))
        self.GetSystemTime_cb = self.GetSystemTime_type(self.hooked_GetSystemTime)

    def hooked_GetLocalTime(self, lpSystemTime):
        self.unhook_all()
        self.kernel32.GetLocalTime(lpSystemTime)
        self.shift_systemtime(lpSystemTime.contents)
        self.hook_all()

    def hooked_GetSystemTime(self, lpSystemTime):
        self.unhook_all()
        self.kernel32.GetSystemTime(lpSystemTime)
        self.shift_systemtime(lpSystemTime.contents)
        self.hook_all()

    def shift_systemtime(self, st):
        try:
            dt = datetime.datetime(st.wYear, st.wMonth, st.wDay, st.wHour, st.wMinute, st.wSecond, st.wMilliseconds * 1000)
            dt += datetime.timedelta(seconds=self.shift_seconds)
            st.wYear = dt.year
            st.wMonth = dt.month
            st.wDay = dt.day
            st.wHour = dt.hour
            st.wMinute = dt.minute
            st.wSecond = dt.second
            st.wMilliseconds = dt.microsecond // 1000
            st.wDayOfWeek = (dt.weekday() + 1) % 7
        except Exception:
            pass

    def apply_inline_hook(self, module_name, func_name, callback):
        module = self.kernel32.GetModuleHandleW(module_name)
        func_addr = self.kernel32.GetProcAddress(module, func_name.encode('ascii'))
        if not func_addr: return
        
        PAGE_EXECUTE_READWRITE = 0x40
        old_protect = wintypes.DWORD()
        
        if self.is_64bits:
            patch = b'\\x48\\xB8' + struct.pack('<Q', ctypes.cast(callback, ctypes.c_void_p).value) + b'\\xFF\\xE0'
        else:
            rel_addr = ctypes.cast(callback, ctypes.c_void_p).value - (func_addr + 5)
            patch = b'\\xE9' + struct.pack('<i', rel_addr)
            
        size = len(patch)
        orig_bytes = ctypes.create_string_buffer(size)
        ctypes.memmove(orig_bytes, func_addr, size)
        
        self.kernel32.VirtualProtect(ctypes.c_void_p(func_addr), ctypes.c_size_t(size), PAGE_EXECUTE_READWRITE, ctypes.byref(old_protect))
        ctypes.memmove(func_addr, patch, size)
        self.kernel32.VirtualProtect(ctypes.c_void_p(func_addr), ctypes.c_size_t(size), old_protect, ctypes.byref(old_protect))
        
        self.hooks.append({'addr': func_addr, 'orig': orig_bytes.raw, 'patch': patch, 'size': size})

    def hook_all(self):
        for h in self.hooks:
            old_protect = wintypes.DWORD()
            self.kernel32.VirtualProtect(ctypes.c_void_p(h['addr']), ctypes.c_size_t(h['size']), 0x40, ctypes.byref(old_protect))
            ctypes.memmove(h['addr'], h['patch'], h['size'])
            self.kernel32.VirtualProtect(ctypes.c_void_p(h['addr']), ctypes.c_size_t(h['size']), old_protect, ctypes.byref(old_protect))

    def unhook_all(self):
        for h in self.hooks:
            old_protect = wintypes.DWORD()
            self.kernel32.VirtualProtect(ctypes.c_void_p(h['addr']), ctypes.c_size_t(h['size']), 0x40, ctypes.byref(old_protect))
            ctypes.memmove(h['addr'], h['orig'], h['size'])
            self.kernel32.VirtualProtect(ctypes.c_void_p(h['addr']), ctypes.c_size_t(h['size']), old_protect, ctypes.byref(old_protect))

    def start(self):
        self.apply_inline_hook("kernel32.dll", "GetLocalTime", self.GetLocalTime_cb)
        self.apply_inline_hook("kernel32.dll", "GetSystemTime", self.GetSystemTime_cb)
        
    def stop(self):
        self.unhook_all()
        self.hooks = []

class AftOreGUI:
    def __init__(self, root):
        self.root = root
        self.root.title("Aft-Ore Temporal VPN")
        self.root.geometry("650x450")
        self.root.configure(bg="#0a0a0a")
        
        self.time_hooker = None
        self.create_overlay()
        
        # Styling
        bg_color = "#0a0a0a"
        fg_color = "#ffffff"
        accent_color = "#3b82f6"
        
        # Logo
        self.canvas = tk.Canvas(root, width=80, height=80, bg=bg_color, highlightthickness=0)
        self.canvas.pack(pady=10)
        # Draw a blue shield/logo
        self.canvas.create_oval(10, 10, 70, 70, fill="#1e3a8a", outline="#3b82f6", width=3)
        self.canvas.create_polygon(40, 20, 60, 35, 60, 55, 40, 70, 20, 55, 20, 35, fill="#3b82f6", outline="#60a5fa", width=2)
        self.canvas.create_text(40, 45, text="A-O", fill="white", font=("Helvetica", 14, "bold"))

        # Title
        title_label = tk.Label(root, text="Aft-Ore Temporal VPN", font=("Helvetica", 18, "bold"), bg=bg_color, fg=accent_color)
        title_label.pack(pady=5)
        
        # Input Frame
        input_frame = tk.Frame(root, bg=bg_color)
        input_frame.pack(pady=10)
        
        tk.Label(input_frame, text="Amount:", bg=bg_color, fg=fg_color, font=("Helvetica", 11)).pack(side=tk.LEFT, padx=5)
        
        self.amount_var = tk.StringVar(value="30")
        self.amount_entry = tk.Entry(input_frame, textvariable=self.amount_var, width=6, bg="#111111", fg=fg_color, insertbackground=fg_color, font=("Helvetica", 11))
        self.amount_entry.pack(side=tk.LEFT, padx=2)
        
        self.unit_var = tk.StringVar(value="Days")
        unit_menu = tk.OptionMenu(input_frame, self.unit_var, "Days", "Hours", "Minutes", "Seconds")
        unit_menu.config(bg="#111111", fg=fg_color, font=("Helvetica", 10), highlightthickness=0)
        unit_menu.pack(side=tk.LEFT, padx=2)
        
        self.direction_var = tk.StringVar(value="After")
        tk.Radiobutton(input_frame, text="Past", variable=self.direction_var, value="Past", bg=bg_color, fg=fg_color, selectcolor="#111111", activebackground=bg_color, activeforeground=fg_color).pack(side=tk.LEFT, padx=2)
        tk.Radiobutton(input_frame, text="After", variable=self.direction_var, value="After", bg=bg_color, fg=fg_color, selectcolor="#111111", activebackground=bg_color, activeforeground=fg_color).pack(side=tk.LEFT, padx=2)
        
        # Buttons Frame
        btn_frame = tk.Frame(root, bg=bg_color)
        btn_frame.pack(pady=15)
        
        self.start_btn = tk.Button(btn_frame, text="▶ Start VPN", command=self.start_proxy, bg="#10b981", fg="white", font=("Helvetica", 11, "bold"), width=15, relief=tk.FLAT, cursor="hand2")
        self.start_btn.pack(side=tk.LEFT, padx=10)
        
        self.stop_btn = tk.Button(btn_frame, text="■ Stop VPN", command=self.stop_proxy, bg="#ef4444", fg="white", font=("Helvetica", 11, "bold"), width=15, state=tk.DISABLED, relief=tk.FLAT, cursor="hand2")
        self.stop_btn.pack(side=tk.LEFT, padx=10)
        
        self.launch_btn = tk.Button(btn_frame, text="Launch Hooked App", command=self.launch_hooked_app, bg="#3b82f6", fg="white", font=("Helvetica", 11, "bold"), width=18, state=tk.DISABLED, relief=tk.FLAT, cursor="hand2")
        self.launch_btn.pack(side=tk.LEFT, padx=10)
        
        # Log Area
        tk.Label(root, text="Proxy Logs & Status:", bg=bg_color, fg="#888888", font=("Helvetica", 9)).pack(anchor="w", padx=20)
        self.log_area = scrolledtext.ScrolledText(root, width=75, height=12, bg="#000000", fg="#10b981", font=("Consolas", 10))
        self.log_area.pack(pady=5, padx=20, fill=tk.BOTH, expand=True)
        
        self.process = None
        self.root.protocol("WM_DELETE_WINDOW", self.on_closing)

    def on_closing(self):
        self.stop_proxy()
        self.root.destroy()

    def create_overlay(self):
        self.overlay = tk.Toplevel(self.root)
        self.overlay.overrideredirect(True)
        self.overlay.attributes("-topmost", True)
        self.overlay.attributes("-transparentcolor", "black")
        self.overlay.config(bg="black")
        
        lbl = tk.Label(self.overlay, text="VT", font=("Helvetica", 20, "bold"), fg="#3b82f6", bg="black")
        lbl.pack()
        
        screen_h = self.root.winfo_screenheight()
        self.overlay.geometry(f"+20+{screen_h - 60}")
        self.overlay.withdraw()

    def log(self, text):
        self.log_area.insert(tk.END, text + "\\n")
        self.log_area.see(tk.END)

    def read_output(self, pipe):
        for line in iter(pipe.readline, b''):
            self.root.after(0, self.log, line.decode('utf-8', errors='replace').strip())

    def start_proxy(self):
        amount_str = self.amount_var.get()
        try:
            amount = float(amount_str)
        except ValueError:
            messagebox.showerror("Error", "Please enter a valid number.")
            return
            
        unit = self.unit_var.get()
        direction = self.direction_var.get()
        
        multipliers = {"Days": 86400, "Hours": 3600, "Minutes": 60, "Seconds": 1}
        total_seconds = int(amount * multipliers.get(unit, 86400))
        
        if direction == "Past":
            total_seconds = -total_seconds
        
        # Write proxy script to disk
        with open("aft-ore-proxy.py", "w") as f:
            f.write(PROXY_SCRIPT)
            
        env = os.environ.copy()
        env["AFT_ORE_SHIFT_SECONDS"] = str(total_seconds)
        
        try:
            # Check if mitmdump is available
            subprocess.run(["mitmdump", "--version"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
            
            kwargs = {}
            if os.name == 'nt':
                kwargs['creationflags'] = subprocess.CREATE_NO_WINDOW
                
            self.process = subprocess.Popen(
                ["mitmdump", "-s", "aft-ore-proxy.py", "--set", "block_global=false"],
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                **kwargs
            )
            
            self.start_btn.config(state=tk.DISABLED, bg="#064e3b")
            self.stop_btn.config(state=tk.NORMAL, bg="#ef4444")
            self.launch_btn.config(state=tk.NORMAL)
            self.amount_entry.config(state=tk.DISABLED)
            
            # Enable Windows Proxy
            set_windows_proxy(True)
            self.log("[*] Windows Proxy automatically enabled (127.0.0.1:8080).")
            
            # Show Overlay
            self.overlay.deiconify()
            
            # Start API Hooking
            self.time_hooker = ProcessTimeHooker(total_seconds)
            self.time_hooker.start()
            self.log("[*] Process-level API Hooks (GetLocalTime/GetSystemTime) injected.")
            
            self.log(f"[*] Started Aft-Ore VPN shifting {amount} {unit} into the {direction.lower()}.")
            self.log("[*] Waiting for traffic...")
            
            threading.Thread(target=self.read_output, args=(self.process.stdout,), daemon=True).start()
        except FileNotFoundError:
            messagebox.showerror("Error", "mitmdump not found.\\nPlease open Command Prompt and run:\\npip install mitmproxy")
        except subprocess.CalledProcessError:
            messagebox.showerror("Error", "mitmdump not found.\\nPlease open Command Prompt and run:\\npip install mitmproxy")

    def stop_proxy(self):
        if self.process:
            self.process.terminate()
            self.process = None
            
            # Disable Windows Proxy
            set_windows_proxy(False)
            self.log("[*] Windows Proxy automatically disabled.")
            
            # Hide Overlay
            self.overlay.withdraw()
            
            # Stop API Hooking
            if self.time_hooker:
                self.time_hooker.stop()
                self.time_hooker = None
            self.log("[*] Process-level API Hooks removed.")
            
            self.log("[*] Stopped Aft-Ore VPN.")
            self.start_btn.config(state=tk.NORMAL, bg="#10b981")
            self.stop_btn.config(state=tk.DISABLED, bg="#7f1d1d")
            self.launch_btn.config(state=tk.DISABLED)
            self.amount_entry.config(state=tk.NORMAL)

    def launch_hooked_app(self):
        filepath = filedialog.askopenfilename(title="Select Python Script to Run Hooked", filetypes=[("Python Files", "*.py")])
        if filepath:
            self.log(f"[*] Launching hooked application: {filepath}")
            def run_app():
                try:
                    exec(open(filepath).read(), globals())
                except Exception as e:
                    self.log(f"[-] App Error: {e}")
            threading.Thread(target=run_app, daemon=True).start()

if __name__ == "__main__":
    root = tk.Tk()
    app = AftOreGUI(root)
    root.mainloop()
`;
    filename = 'aft-ore-gui.py';
  }

  // Ensure Windows line endings for batch files to prevent 'goto' label errors
  const finalContent = type.includes('launcher') || type.includes('exe') ? content.replace(/\r?\n/g, '\r\n') : content;
  const blob = new Blob([finalContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// --- Components ---

const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050505]/80 backdrop-blur-md border-b border-[#222]">
    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="relative flex items-center justify-center w-8 h-8 rounded bg-[#111] border border-[#333]">
          <Clock className="w-4 h-4 text-gray-400" />
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-amber-500/20 rounded" />
        </div>
        <span className="font-mono font-bold tracking-tight text-white">AFT-ORE</span>
      </div>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
        <a href="#downloads" className="hover:text-white transition-colors">Downloads</a>
        <a href="#interface" className="hover:text-white transition-colors">Interface</a>
        <a href="#architecture" className="hover:text-white transition-colors">Architecture</a>
        <a href="#how-to-use" className="hover:text-white transition-colors">How to Use</a>
        <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
      </div>
      <a href="#downloads" className="bg-white text-black px-4 py-2 text-sm font-semibold rounded hover:bg-gray-200 transition-colors flex items-center gap-2">
        <Download className="w-4 h-4" />
        Download Core
      </a>
    </div>
  </nav>
);

const Hero = () => (
  <section className="pt-32 pb-20 px-6 relative overflow-hidden min-h-[90vh] flex items-center">
    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
    <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />
    
    <div className="max-w-5xl mx-auto text-center relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#111]/80 backdrop-blur-sm border border-[#333] text-xs font-mono text-gray-400 mb-8 shadow-2xl">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Temporal Virtualization Layer v2.4.0
        </div>
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white mb-6 leading-[1.1]">
          Change <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-500 to-amber-500 italic pr-2">when</span> you appear to be.
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
          Instead of changing where you are, Aft-Ore intercepts and rewrites your application's perception of time. A bidirectional temporal abstraction layer.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="#downloads" className="w-full sm:w-auto px-8 py-4 bg-white text-black font-bold rounded-lg hover:bg-gray-200 hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
            <Download className="w-5 h-5" />
            Download Core
          </a>
          <a href="#how-to-use" className="w-full sm:w-auto px-8 py-4 bg-[#111]/80 backdrop-blur-sm text-white border border-[#333] font-bold rounded-lg hover:bg-[#222] hover:border-[#444] transition-all flex items-center justify-center gap-2">
            <Layers className="w-5 h-5" />
            Read Documentation
          </a>
        </div>
      </motion.div>
    </div>
  </section>
);

const Downloads = () => (
  <section id="downloads" className="py-24 px-6 bg-[#050505] border-t border-[#1a1a1a]">
    <div className="max-w-5xl mx-auto">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Download Core Components</h2>
        <p className="text-gray-400">Choose the right tool for your operating system and technical expertise.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Windows Desktop App */}
        <div className="bg-[#0a0a0a] border border-blue-500/30 rounded-xl p-6 relative overflow-hidden group hover:border-blue-500/60 transition-colors">
          <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">Recommended</div>
          <div className="w-12 h-12 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6">
            <Monitor className="w-6 h-6 text-blue-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Windows Desktop App</h3>
          <p className="text-gray-400 text-sm mb-6 h-16">The easiest way to use Aft-Ore on Windows. Includes a graphical interface and automated launcher.</p>
          <div className="space-y-3">
            <button onClick={() => downloadScript('python-gui')} className="w-full py-3 bg-[#111] hover:bg-[#222] border border-[#333] text-white text-sm font-semibold rounded flex items-center justify-center gap-2 transition-colors">
              <Download className="w-4 h-4 text-blue-400" /> GUI App (.py)
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => downloadScript('windows-launcher')} className="w-full py-3 bg-[#111] hover:bg-[#222] border border-[#333] text-white text-xs font-semibold rounded flex items-center justify-center gap-2 transition-colors">
                <Terminal className="w-4 h-4 text-emerald-400" /> Run (.bat)
              </button>
              <button onClick={() => downloadScript('windows-exe-builder')} className="w-full py-3 bg-[#111] hover:bg-[#222] border border-[#333] text-white text-xs font-semibold rounded flex items-center justify-center gap-2 transition-colors">
                <Box className="w-4 h-4 text-amber-400" /> Build EXE
              </button>
            </div>
          </div>
        </div>

        {/* Python Proxy CLI */}
        <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-6 hover:border-[#444] transition-colors">
          <div className="w-12 h-12 rounded-lg bg-[#1a1a1a] border border-[#333] flex items-center justify-center mb-6">
            <Server className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Python Proxy (CLI)</h3>
          <p className="text-gray-400 text-sm mb-6 h-16">For advanced users who prefer the command line. Works on Windows, macOS, and Linux.</p>
          <button onClick={() => downloadScript('python-proxy')} className="w-full py-3 bg-[#111] hover:bg-[#222] border border-[#333] text-white text-sm font-semibold rounded flex items-center justify-center gap-2 transition-colors mt-[52px]">
            <Download className="w-4 h-4 text-purple-400" /> Proxy Script (.py)
          </button>
        </div>

        {/* Mac / Linux Desktop App */}
        <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-6 hover:border-[#444] transition-colors">
          <div className="w-12 h-12 rounded-lg bg-[#1a1a1a] border border-[#333] flex items-center justify-center mb-6">
            <Cpu className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Mac / Linux App</h3>
          <p className="text-gray-400 text-sm mb-6 h-16">The easiest way to use Aft-Ore on macOS and Linux. Includes a graphical interface and automated launcher.</p>
          <div className="space-y-3">
            <button onClick={() => downloadScript('python-gui')} className="w-full py-3 bg-[#111] hover:bg-[#222] border border-[#333] text-white text-sm font-semibold rounded flex items-center justify-center gap-2 transition-colors">
              <Download className="w-4 h-4 text-blue-400" /> GUI App (.py)
            </button>
            <button onClick={() => downloadScript('mac-linux-launcher')} className="w-full py-3 bg-[#111] hover:bg-[#222] border border-[#333] text-white text-sm font-semibold rounded flex items-center justify-center gap-2 transition-colors">
              <Terminal className="w-4 h-4 text-emerald-400" /> Run (.sh)
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const InteractiveDemo = () => {
  const [mode, setMode] = useState<'AFT' | 'ORE'>('AFT');
  const [days, setDays] = useState(0);
  const [hours, setHours] = useState(5);
  const [realTime, setRealTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setRealTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const shiftMs = (days * 24 * 60 * 60 * 1000) + (hours * 60 * 60 * 1000);
  const virtualTime = new Date(realTime.getTime() + (mode === 'AFT' ? shiftMs : -shiftMs));

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
  };

  const isAft = mode === 'AFT';
  const activeColor = isAft ? 'text-blue-500' : 'text-amber-500';
  const activeBorder = isAft ? 'border-blue-500/50' : 'border-amber-500/50';
  const activeBg = isAft ? 'bg-blue-500/10' : 'bg-amber-500/10';

  return (
    <section id="interface" className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Control Interface</h2>
          <p className="text-gray-400">Configure your temporal shift parameters.</p>
        </div>

        {/* Live Verification Banner */}
        <div className="mb-8 bg-[#111] border border-[#333] rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-mono text-gray-400">RAW BROWSER TIME (JS):</span>
          </div>
          <div className="text-emerald-400 font-mono text-sm bg-black/50 px-3 py-1.5 rounded border border-emerald-500/20">
            {realTime.toString()}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Control Panel */}
          <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#222]">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-gray-500" />
                <span className="font-mono text-sm text-gray-300">SESSION_CONFIG</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isAft ? 'bg-blue-400' : 'bg-amber-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isAft ? 'bg-blue-500' : 'bg-amber-500'}`}></span>
                </span>
                <span className="font-mono text-xs text-gray-500">ACTIVE</span>
              </div>
            </div>

            {/* Mode Selector */}
            <div className="mb-8">
              <label className="block text-xs font-mono text-gray-500 mb-3 uppercase tracking-wider">Vector Direction</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setMode('AFT')}
                  className={`flex flex-col items-center justify-center p-4 rounded-lg border transition-all ${
                    mode === 'AFT' 
                      ? 'border-blue-500 bg-blue-500/10 text-blue-400' 
                      : 'border-[#333] bg-[#111] text-gray-500 hover:border-[#444]'
                  }`}
                >
                  <ArrowRight className="w-6 h-6 mb-2" />
                  <span className="font-bold tracking-widest">AFT</span>
                  <span className="text-[10px] font-mono opacity-70 mt-1">FORWARD (FUTURE)</span>
                </button>
                <button
                  onClick={() => setMode('ORE')}
                  className={`flex flex-col items-center justify-center p-4 rounded-lg border transition-all ${
                    mode === 'ORE' 
                      ? 'border-amber-500 bg-amber-500/10 text-amber-400' 
                      : 'border-[#333] bg-[#111] text-gray-500 hover:border-[#444]'
                  }`}
                >
                  <ArrowLeft className="w-6 h-6 mb-2" />
                  <span className="font-bold tracking-widest">ORE</span>
                  <span className="text-[10px] font-mono opacity-70 mt-1">BACKWARD (PAST)</span>
                </button>
              </div>
            </div>

            {/* Magnitude Inputs */}
            <div className="mb-8">
              <label className="block text-xs font-mono text-gray-500 mb-3 uppercase tracking-wider">Shift Magnitude</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#111] border border-[#333] rounded-lg p-3">
                  <label className="block text-[10px] font-mono text-gray-500 mb-1">DAYS</label>
                  <input 
                    type="number" 
                    min="0"
                    value={days}
                    onChange={(e) => setDays(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-transparent text-2xl font-mono text-white outline-none"
                  />
                </div>
                <div className="bg-[#111] border border-[#333] rounded-lg p-3">
                  <label className="block text-[10px] font-mono text-gray-500 mb-1">HOURS</label>
                  <input 
                    type="number" 
                    min="0"
                    value={hours}
                    onChange={(e) => setHours(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-transparent text-2xl font-mono text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <button className={`w-full py-3 rounded font-mono text-sm font-bold tracking-wider transition-colors ${
              isAft ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-amber-600 hover:bg-amber-500 text-white'
            }`}>
              APPLY VIRTUALIZATION
            </button>
          </div>

          {/* Visualization Panel */}
          <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl flex flex-col">
            <div className="flex items-center gap-2 mb-8 pb-4 border-b border-[#222]">
              <Globe className="w-5 h-5 text-gray-500" />
              <span className="font-mono text-sm text-gray-300">TEMPORAL_STATE</span>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-8">
              {/* Real Time */}
              <div className="relative p-6 rounded-lg border border-[#333] bg-[#111]">
                <div className="absolute -top-3 left-4 bg-[#0a0a0a] px-2 text-xs font-mono text-gray-500">HOST SYSTEM TIME</div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-3xl font-mono text-gray-300">{formatTime(realTime)}</div>
                    <div className="text-sm font-mono text-gray-500 mt-1">{formatDate(realTime)}</div>
                  </div>
                  <div className="text-xs font-mono text-gray-600">UTC{realTime.getTimezoneOffset() / -60 >= 0 ? '+' : ''}{realTime.getTimezoneOffset() / -60}</div>
                </div>
              </div>

              {/* Connection Line */}
              <div className="flex justify-center relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-16 bg-[#333]" />
                <div className={`relative z-10 w-8 h-8 rounded-full border border-[#333] bg-[#0a0a0a] flex items-center justify-center ${activeColor}`}>
                  {isAft ? <ArrowRight className="w-4 h-4 rotate-90" /> : <ArrowLeft className="w-4 h-4 -rotate-90" />}
                </div>
              </div>

              {/* Virtual Time */}
              <motion.div 
                className={`relative p-6 rounded-lg border ${activeBorder} ${activeBg}`}
                animate={{ 
                  boxShadow: isAft ? '0 0 20px rgba(59, 130, 246, 0.1)' : '0 0 20px rgba(245, 158, 11, 0.1)'
                }}
              >
                <div className={`absolute -top-3 left-4 bg-[#0a0a0a] px-2 text-xs font-mono ${activeColor}`}>VIRTUALIZED TIME</div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className={`text-4xl font-mono font-bold ${activeColor}`}>{formatTime(virtualTime)}</div>
                    <div className={`text-sm font-mono mt-1 opacity-80 ${activeColor}`}>{formatDate(virtualTime)}</div>
                  </div>
                  <div className={`text-xs font-mono opacity-60 ${activeColor}`}>
                    {isAft ? '+' : '-'}{days}d {hours}h
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Architecture = () => (
  <section id="architecture" className="py-24 px-6 bg-[#080808] border-y border-[#1a1a1a]">
    <div className="max-w-7xl mx-auto">
      <div className="mb-16 md:w-2/3">
        <h2 className="text-3xl font-bold text-white mb-4">Three Layers of Abstraction</h2>
        <p className="text-gray-400 text-lg">Aft-Ore operates at multiple levels of the stack, allowing you to choose the right scope for your temporal virtualization needs.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            icon: <Cpu className="w-6 h-6 text-blue-400" />,
            title: "System-Level",
            desc: "OS time function interception via Windows API hooks, Linux LD_PRELOAD, or Mobile Xposed. Affects the entire host device.",
            tags: ["Global", "Deep Hook", "Root/Admin Req"]
          },
          {
            icon: <Server className="w-6 h-6 text-purple-400" />,
            title: "Network-Level",
            desc: "Proxy layer that intercepts HTTP/HTTPS traffic and dynamically rewrites timestamps in requests and responses.",
            tags: ["MITM", "Header Rewrite", "No Client Mod"]
          },
          {
            icon: <Box className="w-6 h-6 text-amber-400" />,
            title: "Sandbox Level",
            desc: "Per-app virtualized time inside isolated environments. The rest of the system remains completely unaffected.",
            tags: ["Isolated", "Containerized", "Safest"]
          }
        ].map((layer, i) => (
          <div key={i} className="bg-[#111] border border-[#222] p-8 rounded-xl hover:border-[#444] transition-colors">
            <div className="w-12 h-12 rounded-lg bg-[#1a1a1a] border border-[#333] flex items-center justify-center mb-6">
              {layer.icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-3">{layer.title}</h3>
            <p className="text-gray-400 mb-6 text-sm leading-relaxed">{layer.desc}</p>
            <div className="flex flex-wrap gap-2">
              {layer.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-[#1a1a1a] border border-[#333] rounded text-[10px] font-mono text-gray-400 uppercase">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const HowToUse = () => {
  const [activeTab, setActiveTab] = useState<'windows' | 'macos' | 'linux'>('windows');

  return (
    <section id="how-to-use" className="py-24 px-6 bg-[#050505]">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">How to Use</h2>
          <p className="text-gray-400">Step-by-step deployment instructions for all operating systems.</p>
        </div>

        <div className="bg-[#0a0a0a] border border-[#222] rounded-xl overflow-hidden shadow-2xl">
          {/* Tabs */}
          <div className="flex border-b border-[#222] bg-[#111]">
            {(['windows', 'macos', 'linux'] as const).map((os) => (
              <button
                key={os}
                onClick={() => setActiveTab(os)}
                className={`flex-1 py-4 text-sm font-semibold uppercase tracking-wider transition-colors ${
                  activeTab === os 
                    ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1a1a1a]' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-[#161616]'
                }`}
              >
                {os}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-8">
            {activeTab === 'windows' && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Server className="w-5 h-5 text-purple-400" /> Network-Level (Python Proxy)
                  </h3>
                  <p className="text-gray-400 mb-6 text-sm">The easiest way to use Aft-Ore on Windows. This intercepts your web traffic and changes the time on the fly.</p>
                  
                  <div className="space-y-6">
                    <div className="bg-[#050505] border border-[#333] rounded-lg p-5">
                      <h4 className="text-white font-bold mb-2 text-sm flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#222] text-xs">1</span> 
                        Download the Desktop App
                      </h4>
                      <p className="text-gray-400 text-sm mb-2">Click "Download Core" above and download <strong>BOTH</strong> the <code className="text-blue-400">Python GUI (Desktop App)</code> and the <code className="text-emerald-400">Windows Launcher (.bat)</code>. Place them in the same folder.</p>
                    </div>

                    <div className="bg-[#050505] border border-[#333] rounded-lg p-5">
                      <h4 className="text-white font-bold mb-2 text-sm flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#222] text-xs">2</span> 
                        Run the Launcher
                      </h4>
                      <p className="text-gray-400 text-sm mb-2">Double-click the <strong>Start-Aft-Ore.bat</strong> file. It will automatically install the required packages and open the graphical user interface!</p>
                      <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded text-xs text-blue-200">
                        <strong>Inside the App:</strong> Type the number of days you want to shift, click <strong>Start VPN</strong>, and watch the logs appear in the window. Click <strong>Stop VPN</strong> when you're done.
                      </div>
                    </div>

                    <div className="bg-[#1a1500] border border-amber-500/30 rounded-lg p-5 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                      <h4 className="text-amber-400 font-bold mb-2 text-sm flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/20 text-xs">3</span> 
                        CRITICAL: Install Certificate (Fixes TLS/SSL Errors)
                      </h4>
                      <p className="text-gray-300 text-sm mb-3">If you see <code className="text-red-400 bg-red-400/10 px-1 rounded">Client TLS handshake failed</code> in your console, you must do this step so your browser trusts the proxy.</p>
                      <ul className="text-gray-400 text-sm space-y-3 list-decimal list-inside">
                        <li>Go to Windows <strong>Settings {'>'} Network & Internet {'>'} Proxy</strong>.</li>
                        <li>Turn on "Use a proxy server". Set Address to <code className="text-gray-300 font-mono bg-black/30 px-1">127.0.0.1</code> and Port to <code className="text-gray-300 font-mono bg-black/30 px-1">8080</code>. Click Save.</li>
                        <li>Open your web browser and go to <a href="http://mitm.it" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-bold">http://mitm.it</a></li>
                        <li>Click the Windows icon to download the certificate.</li>
                        <li className="text-amber-200"><strong>IMPORTANT:</strong> Double-click the downloaded file. <strong>Leave the password blank when asked.</strong> When asked where to save it, you MUST select <strong>"Place all certificates in the following store"</strong>, click Browse, and select <strong>"Trusted Root Certification Authorities"</strong>.</li>
                      </ul>
                    </div>

                    <div className="bg-[#050505] border border-[#333] rounded-lg p-5">
                      <h4 className="text-white font-bold mb-2 text-sm flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#222] text-xs">?</span> 
                        Why didn't my Windows clock change?
                      </h4>
                      <p className="text-gray-400 text-sm mb-2">
                        <strong>UPDATE: The proxy now injects JavaScript!</strong> The Network-Level proxy changes the time in <strong>HTTP/HTTPS web traffic</strong> AND it now injects code to spoof the browser's internal <code className="bg-black/30 px-1">Date.now()</code>.
                      </p>
                      <p className="text-gray-500 text-xs">
                        It <strong>does not</strong> change your Windows taskbar clock. This is intentional and much safer. Your computer's core OS remains stable, while the websites you visit are completely tricked into thinking it's the future.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-[#222] w-full" />

                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-400" /> System-Level (Advanced)
                  </h3>
                  <p className="text-gray-400 mb-4 text-sm">Native Windows system-level hooking requires complex API injection (like Detours). For system-level testing on Windows, we highly recommend running your target app inside WSL2 (Windows Subsystem for Linux) and using the Linux instructions.</p>
                </div>
              </div>
            )}

            {activeTab === 'macos' && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Server className="w-5 h-5 text-purple-400" /> Network-Level (Python Proxy)
                  </h3>
                  <p className="text-gray-400 mb-6 text-sm">The easiest method for macOS. Intercepts web traffic to change perceived time.</p>
                  
                  <div className="space-y-6">
                    <div className="bg-[#050505] border border-[#333] rounded-lg p-5">
                      <h4 className="text-white font-bold mb-2 text-sm flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#222] text-xs">1</span> 
                        Install & Run
                      </h4>
                      <p className="text-gray-400 text-sm mb-2">Open Terminal, install mitmproxy, navigate to your downloads, and run it:</p>
                      <code className="block bg-[#111] p-2 rounded text-blue-400 font-mono text-sm leading-relaxed">
                        pip3 install mitmproxy<br/>
                        cd ~/Downloads<br/>
                        AFT_ORE_DAYS=30 mitmdump -s aft-ore-proxy.py
                      </code>
                    </div>

                    <div className="bg-[#050505] border border-[#333] rounded-lg p-5">
                      <h4 className="text-white font-bold mb-2 text-sm flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#222] text-xs">2</span> 
                        Trust the Certificate
                      </h4>
                      <ul className="text-gray-400 text-sm space-y-2 list-disc list-inside">
                        <li>Go to System Settings {'>'} Network {'>'} Proxies. Enable Web Proxy (HTTP) and Secure Web Proxy (HTTPS) to <code className="text-gray-300">127.0.0.1:8080</code>.</li>
                        <li>Open Safari/Chrome and go to <a href="http://mitm.it" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">http://mitm.it</a>.</li>
                        <li>Download the Apple certificate, open Keychain Access, find "mitmproxy", double-click it, and set "Always Trust".</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="h-px bg-[#222] w-full" />

                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-400" /> System-Level (DYLD_INSERT_LIBRARIES)
                  </h3>
                  <p className="text-gray-400 mb-4 text-sm">For terminal apps and scripts. Note: System Integrity Protection (SIP) must be disabled for Apple-signed binaries.</p>
                  <div className="bg-[#050505] border border-[#333] rounded-lg p-4 font-mono text-sm text-gray-300 space-y-2">
                    <p className="text-gray-500"># 1. Compile the dynamic library in Terminal</p>
                    <p><span className="text-blue-400">clang</span> -shared -fPIC -o aft-ore-hook.dylib aft-ore-hook.c</p>
                    <p className="text-gray-500 mt-4"># 2. Run your app with the temporal shift (e.g., +10 days = 864000 seconds)</p>
                    <p><span className="text-blue-400">AFT_ORE_OFFSET</span>=864000 <span className="text-blue-400">DYLD_INSERT_LIBRARIES</span>=./aft-ore-hook.dylib ./your_application</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'linux' && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-400" /> System-Level (LD_PRELOAD)
                  </h3>
                  <p className="text-gray-400 mb-4 text-sm">The most powerful method. Intercepts time syscalls for a specific process without root privileges.</p>
                  <div className="bg-[#050505] border border-[#333] rounded-lg p-4 font-mono text-sm text-gray-300 space-y-2">
                    <p className="text-gray-500"># 1. Navigate to where you downloaded the C-Hook</p>
                    <p><span className="text-blue-400">cd</span> ~/Downloads</p>
                    <p className="text-gray-500 mt-4"># 2. Compile the shared library</p>
                    <p><span className="text-blue-400">gcc</span> -shared -fPIC -ldl -o aft-ore-hook.so aft-ore-hook.c</p>
                    <p className="text-gray-500 mt-4"># 3. Run your app with the temporal shift (e.g., +10 days = 864000 seconds)</p>
                    <p><span className="text-blue-400">AFT_ORE_OFFSET</span>=864000 <span className="text-blue-400">LD_PRELOAD</span>=./aft-ore-hook.so date</p>
                  </div>
                </div>
                
                <div className="h-px bg-[#222] w-full" />

                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Server className="w-5 h-5 text-purple-400" /> Network-Level (Python Proxy)
                  </h3>
                  <p className="text-gray-400 mb-4 text-sm">Rewrites HTTP/HTTPS timestamp headers on the fly.</p>
                  <div className="bg-[#050505] border border-[#333] rounded-lg p-4 font-mono text-sm text-gray-300 space-y-2">
                    <p className="text-gray-500"># 1. Install mitmproxy and run the script</p>
                    <p><span className="text-blue-400">pip3</span> install mitmproxy</p>
                    <p><span className="text-blue-400">cd</span> ~/Downloads</p>
                    <p><span className="text-blue-400">AFT_ORE_DAYS</span>=30 <span className="text-blue-400">mitmdump</span> -s aft-ore-proxy.py</p>
                    <p className="text-gray-500 mt-4"># 2. Configure your system/browser to use http://127.0.0.1:8080 as a proxy</p>
                    <p className="text-gray-500"># 3. Visit http://mitm.it to install the CA certificate</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const UseCases = () => (
  <section id="use-cases" className="py-24 px-6">
    <div className="max-w-7xl mx-auto">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <div>
          <h2 className="text-3xl font-bold text-white mb-6">Legitimate Applications</h2>
          <p className="text-gray-400 mb-8 text-lg">
            Time is a notoriously difficult variable to test. Aft-Ore provides deterministic control over the temporal environment.
          </p>
          
          <div className="space-y-6">
            {[
              {
                icon: <Shield className="w-5 h-5 text-emerald-500" />,
                title: "Security Research",
                desc: "Test client-server trust boundaries. Identify vulnerabilities in time-based cryptographic tokens, session expirations, and rate limiters."
              },
              {
                icon: <Zap className="w-5 h-5 text-amber-500" />,
                title: "QA & Automation",
                desc: "Simulate future dates to test subscription renewals, cron jobs, and scheduled content without waiting or changing server clocks."
              },
              {
                icon: <Terminal className="w-5 h-5 text-blue-500" />,
                title: "Debugging Logic",
                desc: "Reproduce time-dependent bugs (like leap year issues or timezone edge cases) instantly in an isolated sandbox."
              }
            ].map((uc, i) => (
              <div key={i} className="flex gap-4">
                <div className="mt-1">{uc.icon}</div>
                <div>
                  <h4 className="text-white font-bold mb-1">{uc.title}</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">{uc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-amber-500/10 rounded-2xl blur-2xl" />
          <div className="relative bg-[#0a0a0a] border border-[#222] rounded-2xl p-6 font-mono text-sm overflow-hidden">
            <div className="flex gap-2 mb-4 border-b border-[#222] pb-4">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
            </div>
            <div className="text-gray-500 space-y-2">
              <p className="text-gray-600"># 1. Compile the System-Level Hook</p>
              <p><span className="text-blue-400">gcc</span> <span className="text-gray-300">-shared -fPIC -ldl -o aft-ore-hook.so aft-ore-hook.c</span></p>
              <p className="text-gray-600 mt-4"># 2. Execute target with temporal shift (e.g. +30 days)</p>
              <p><span className="text-blue-400">AFT_ORE_OFFSET</span><span className="text-gray-300">=2592000 </span><span className="text-blue-400">LD_PRELOAD</span><span className="text-gray-300">=./aft-ore-hook.so date</span></p>
              <p className="text-amber-400">&gt;&gt; Sun Apr 26 14:32:01 UTC 2026</p>
              <p className="text-gray-600 mt-4"># OR: Run the Network Proxy Layer</p>
              <p><span className="text-blue-400">AFT_ORE_DAYS</span><span className="text-gray-300">=30 </span><span className="text-blue-400">mitmdump</span><span className="text-gray-300"> -s aft-ore-proxy.py</span></p>
              <p className="text-emerald-400">&gt;&gt; Proxy listening at http://*:8080</p>
              <p className="text-emerald-400">&gt;&gt; Intercepting and rewriting Date headers...</p>
              <p className="text-gray-600 animate-pulse">_</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "Can I use this WITHOUT enabling the proxy in Windows Settings?",
      a: "No, not for web browsers. Aft-Ore works by intercepting the network traffic between your browser and the internet to rewrite the timestamps. If you don't tell Windows (or your browser) to route its traffic through Aft-Ore's local proxy (127.0.0.1:8080), the traffic goes straight to the internet and Aft-Ore can't intercept it. It's exactly like a real VPN—if you don't connect to it, it can't protect (or in this case, spoof) your traffic."
    },
    {
      q: "Why do I get the real date when I Google 'What day is it today'?",
      a: "Because search engines like Google calculate the answer on their own backend servers using their own internal atomic clocks. They don't ask your browser what time it is to generate that search result. Aft-Ore changes the time in your browser's JavaScript and in the network headers (which tricks frontend applications, local scripts, and API expirations), but it cannot hack into Google's backend servers to change their internal clocks."
    },
    {
      q: "Why does AI Studio or high-security sites still show the real date?",
      a: "Two reasons: First, AI models get their time injected directly from their host servers, not from your browser. Second, high-security websites use strict Content Security Policies (CSP) that block 'inline scripts' to prevent hacking. We just updated the Python Proxy to actively strip CSP headers so the JavaScript time-spoofing works on more sites, but server-rendered data will always remain accurate."
    },
    {
      q: "Does this change my computer's actual clock?",
      a: "No, and that is by design. Aft-Ore changes the time for the applications and websites you are testing, without messing up your host operating system's clock. The System-Level hook intercepts OS calls for specific processes, and the Network-Level proxy intercepts HTTP headers and injects JavaScript to spoof the browser's Date object."
    },
    {
      q: "Why do I get a 'Client TLS handshake failed' error?",
      a: "Because the proxy is intercepting secure HTTPS traffic. Your browser correctly identifies this as a Man-In-The-Middle (MITM) and blocks it. To fix this, you MUST go to http://mitm.it while the proxy is running and install the certificate to your 'Trusted Root Certification Authorities'."
    },
    {
      q: "What is the difference between System-Level and Network-Level?",
      a: "System-Level (C-Hook) intercepts low-level OS time requests (like gettimeofday). It works for any application (terminals, games, backend servers) but requires compiling C code. Network-Level (Python Proxy) intercepts web traffic and injects JavaScript. It is much easier to set up and perfect for testing websites and web APIs."
    },
    {
      q: "Is this a real VPN?",
      a: "It is a Temporal Virtual Private Network. Instead of tunneling your traffic to a different geographic location (changing WHERE you are), it tunnels your application's state to a different point in time (changing WHEN you are)."
    }
  ];

  return (
    <section id="faq" className="py-24 px-6 bg-[#080808] border-t border-[#1a1a1a]">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <HelpCircle className="w-8 h-8 text-blue-500" />
            Frequently Asked Questions
          </h2>
          <p className="text-gray-400">Everything you need to know about temporal virtualization.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-[#111] border border-[#222] rounded-lg overflow-hidden transition-colors hover:border-[#333]">
              <button 
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full px-6 py-4 text-left flex items-center justify-between text-white font-semibold"
              >
                {faq.q}
                <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
              </button>
              {openIndex === i && (
                <div className="px-6 pb-4 text-gray-400 text-sm leading-relaxed border-t border-[#222] pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="border-t border-[#1a1a1a] bg-[#050505] py-12 px-6">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5 text-gray-500" />
        <span className="font-mono font-bold text-gray-300">AFT-ORE</span>
      </div>
      <div className="text-sm text-gray-600 font-mono">
        Temporal Virtualization Layer &copy; {new Date().getFullYear()}
      </div>
      <div className="flex gap-6 text-sm text-gray-500">
        <a href="#" className="hover:text-white transition-colors">Documentation</a>
        <a href="#" className="hover:text-white transition-colors">GitHub</a>
        <a href="#" className="hover:text-white transition-colors">Security</a>
      </div>
    </div>
  </footer>
);

export default function App() {
  return (
    <div className="min-h-screen selection:bg-blue-500/30 relative">
      {/* Overlapping Python Logo Watermark */}
      <div className="fixed bottom-8 right-8 z-[100] opacity-20 pointer-events-none drop-shadow-[0_0_15px_rgba(55,118,171,0.5)]">
        <svg viewBox="0 0 110 110" width="120" height="120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M53.7 0C25.5 0 21.6 12.2 21.6 12.2L21.4 37.5H54.5V42.7H12.3C12.3 42.7 0 40.4 0 69.6C0 98.8 10.8 101.5 10.8 101.5H22V85.7C22 85.7 21.6 55.4 52.5 55.4C83.4 55.4 84.5 34.6 84.5 34.6V15.2C84.5 15.2 87.2 0 53.7 0ZM39.6 20.3C43.5 20.3 46.6 23.4 46.6 27.3C46.6 31.2 43.5 34.3 39.6 34.3C35.7 34.3 32.6 31.2 32.6 27.3C32.6 23.4 35.7 20.3 39.6 20.3Z" fill="#3776AB"/>
          <path d="M55.8 109.5C84 109.5 87.9 97.3 87.9 97.3L88.1 72H55V66.8H97.2C97.2 66.8 109.5 69.1 109.5 39.9C109.5 10.7 98.7 8 98.7 8H87.5V23.8C87.5 23.8 87.9 54.1 57 54.1C26.1 54.1 25 74.9 25 74.9V94.3C25 94.3 22.3 109.5 55.8 109.5ZM69.9 89.2C66 89.2 62.9 86.1 62.9 82.2C62.9 78.3 66 75.2 69.9 75.2C73.8 75.2 76.9 78.3 76.9 82.2C76.9 86.1 73.8 89.2 69.9 89.2Z" fill="#FFD43B"/>
        </svg>
      </div>
      <Navbar />
      <main>
        <Hero />
        <Downloads />
        <InteractiveDemo />
        <Architecture />
        <HowToUse />
        <UseCases />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
