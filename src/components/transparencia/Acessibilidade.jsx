import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, Type, Contrast, Palette, Keyboard, Map, X } from "lucide-react";

export default function Acessibilidade() {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState({
    fonteGrande: false,
    altoContraste: false,
    tonsCinza: false,
    teclasAtalho: true,
  });

  useEffect(() => {
    const saved = localStorage.getItem("acessibilidade");
    if (saved) {
      const parsed = JSON.parse(saved);
      setConfig(parsed);
      aplicarConfiguracoes(parsed);
    }

    if (config.teclasAtalho) {
      document.addEventListener("keydown", handleKeyboard);
      return () => document.removeEventListener("keydown", handleKeyboard);
    }
  }, []);

  const handleKeyboard = (e) => {
    if (e.altKey) {
      switch (e.key) {
        case "1":
          e.preventDefault();
          toggleConfig("fonteGrande");
          break;
        case "2":
          e.preventDefault();
          toggleConfig("altoContraste");
          break;
        case "3":
          e.preventDefault();
          toggleConfig("tonsCinza");
          break;
        case "a":
          e.preventDefault();
          setOpen(true);
          break;
      }
    }
  };

  const aplicarConfiguracoes = (cfg) => {
    const root = document.documentElement;

    if (cfg.fonteGrande) {
      root.style.fontSize = "120%";
    } else {
      root.style.fontSize = "100%";
    }

    if (cfg.altoContraste) {
      root.classList.add("alto-contraste");
    } else {
      root.classList.remove("alto-contraste");
    }

    if (cfg.tonsCinza) {
      root.classList.add("tons-cinza");
    } else {
      root.classList.remove("tons-cinza");
    }
  };

  const toggleConfig = (key) => {
    const newConfig = { ...config, [key]: !config[key] };
    setConfig(newConfig);
    localStorage.setItem("acessibilidade", JSON.stringify(newConfig));
    aplicarConfiguracoes(newConfig);
  };

  const resetar = () => {
    const defaultConfig = {
      fonteGrande: false,
      altoContraste: false,
      tonsCinza: false,
      teclasAtalho: true,
    };
    setConfig(defaultConfig);
    localStorage.setItem("acessibilidade", JSON.stringify(defaultConfig));
    aplicarConfiguracoes(defaultConfig);
  };

  return (
    <>
      <style>{`
        .alto-contraste {
          filter: contrast(1.5) !important;
        }
        .alto-contraste * {
          border-color: #000 !important;
        }
        .tons-cinza {
          filter: grayscale(100%) !important;
        }
      `}</style>

      <Button
        onClick={() => setOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 bg-green-700 hover:bg-green-800 text-white rounded-l-full rounded-r-none shadow-lg z-50 px-3 py-8 flex items-center gap-2"
        style={{ writingMode: "vertical-rl" }}
      >
        <Eye className="w-5 h-5" />
        <span className="font-semibold">Acessibilidade</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Acessibilidade
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <Type className="w-5 h-5 text-green-700" />
                <div>
                  <div className="font-medium">Fonte Grande</div>
                  <div className="text-xs text-gray-500">Alt + 1</div>
                </div>
              </div>
              <Switch
                checked={config.fonteGrande}
                onCheckedChange={() => toggleConfig("fonteGrande")}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <Contrast className="w-5 h-5 text-green-700" />
                <div>
                  <div className="font-medium">Alto Contraste</div>
                  <div className="text-xs text-gray-500">Alt + 2</div>
                </div>
              </div>
              <Switch
                checked={config.altoContraste}
                onCheckedChange={() => toggleConfig("altoContraste")}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <Palette className="w-5 h-5 text-green-700" />
                <div>
                  <div className="font-medium">Tons de Cinza</div>
                  <div className="text-xs text-gray-500">Alt + 3</div>
                </div>
              </div>
              <Switch
                checked={config.tonsCinza}
                onCheckedChange={() => toggleConfig("tonsCinza")}
              />
            </div>

            <button
              onClick={() => window.location.href = "/Acessibilidade"}
              className="flex items-center justify-between w-full p-3 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <Keyboard className="w-5 h-5 text-green-700" />
                <div className="font-medium text-left">Teclas de Atalho</div>
              </div>
              <span className="text-gray-400">→</span>
            </button>

            <button
              onClick={() => window.location.href = "/#mapa-site"}
              className="flex items-center justify-between w-full p-3 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <Map className="w-5 h-5 text-green-700" />
                <div className="font-medium text-left">Mapa do Site</div>
              </div>
              <span className="text-gray-400">→</span>
            </button>

            <div className="pt-4 border-t flex gap-2">
              <Button variant="outline" onClick={resetar} className="flex-1">
                Resetar
              </Button>
              <Button onClick={() => setOpen(false)} className="flex-1 bg-green-700 hover:bg-green-800">
                Fechar
              </Button>
            </div>

            <div className="text-xs text-gray-500 text-center">
              Pressione Alt + A para abrir esta janela
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}