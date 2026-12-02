"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Produto } from "@/lib/specs";
import {
  FATOR_TEMPERATURA,
  GRUPOS_CIRCUITO,
  RESPOSTAS_CIRCUITO,
  correnteDeProjeto,
  montarProjetoCircuito,
  type Condutores,
  type RespostasCircuito,
  type Uso,
} from "@/lib/simulador-eletricista";
import { Numero, Opcoes } from "@/components/simulador-campos";
import { ListaDeCompras } from "@/components/simulador-lista";

/**
 * A área do eletricista do /simulador: o dimensionamento de um circuito. A
 * lógica e as tabelas, com a fonte de cada uma, moram em
 * lib/simulador-eletricista.ts; aqui só há pergunta e tela.
 */
export function SimuladorEletricista({ base }: { base: Record<string, Produto> }) {
  const [r, setR] = useState<RespostasCircuito>(RESPOSTAS_CIRCUITO);
  const [pronto, setPronto] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const interagiu = useRef(false);
  const projeto = useMemo(() => (pronto ? montarProjetoCircuito(r) : null), [pronto, r]);
  const ib = correnteDeProjeto(r);
  const muda = <K extends keyof RespostasCircuito>(campo: K) => (v: RespostasCircuito[K]) => setR((a) => ({ ...a, [campo]: v }));

  useEffect(() => {
    if (interagiu.current) titulo.current?.focus();
  }, [pronto]);

  if (projeto) {
    return (
      <ListaDeCompras
        titulo={projeto.titulo}
        motivos={projeto.motivos}
        avisos={projeto.avisos}
        itens={projeto.itens}
        grupos={GRUPOS_CIRCUITO}
        nota="As tabelas são do guia de dimensionamento da Prysmian e do catálogo de minidisjuntores da Siemens, com link no fim da página. O site ainda não tem ficha de cabo nem de disjuntor."
        base={base}
        tituloRef={titulo}
        aoAjustar={() => {
          interagiu.current = true;
          setPronto(false);
        }}
        aoRefazer={() => {
          interagiu.current = true;
          setR(RESPOSTAS_CIRCUITO);
          setPronto(false);
        }}
      />
    );
  }

  return (
    <div className="painel surgir p-5 sm:p-7">
      <h2 ref={titulo} tabIndex={-1} className="titulo-ui text-xl outline-none">
        O circuito a dimensionar
      </h2>
      <p className="mt-1 max-w-[70ch] text-[0.88rem] text-tinta-suave">
        Um circuito por vez: a carga, a tensão e o caminho do eletroduto. A
        conta vale para cabo de cobre com isolação de PVC em eletroduto
        embutido ou aparente.
      </p>

      <div className="mt-5 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Numero titulo="Potência da carga" ajuda="A soma dos watts que o circuito alimenta." valor={r.potenciaW} max={40000} passo={100} unidade="W" aoMudar={muda("potenciaW")} />
          <Numero titulo="Comprimento do circuito" ajuda="Do quadro até a carga, pelo caminho do eletroduto." valor={r.comprimentoM} max={300} unidade="m" aoMudar={muda("comprimentoM")} />
        </div>
        <Opcoes<RespostasCircuito["tensao"]>
          titulo="Tensão do circuito"
          valor={r.tensao}
          opcoes={[
            { valor: 127, rotulo: "127 V" },
            { valor: 220, rotulo: "220 V" },
            { valor: 380, rotulo: "380 V" },
          ]}
          aoMudar={muda("tensao")}
        />
        <Opcoes<Condutores>
          titulo="Tipo de circuito"
          valor={r.condutores}
          opcoes={[
            { valor: 2, rotulo: "Monofásico ou bifásico", detalhe: "Fase e neutro, ou duas fases: 2 condutores carregados" },
            { valor: 3, rotulo: "Trifásico", detalhe: "3 condutores carregados" },
          ]}
          aoMudar={muda("condutores")}
        />
        <Opcoes<Uso>
          titulo="Para que é o circuito?"
          ajuda="Define a seção mínima. Circuito de tomadas conta como força."
          valor={r.uso}
          opcoes={[
            { valor: "forca", rotulo: "Força ou tomadas" },
            { valor: "iluminacao", rotulo: "Iluminação" },
          ]}
          aoMudar={muda("uso")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Numero
            titulo="Fator de potência"
            ajuda="Em 100% para carga resistiva (chuveiro, forno). Motor traz o valor na placa."
            valor={r.fpPct}
            min={50}
            max={100}
            passo={5}
            unidade="%"
            aoMudar={muda("fpPct")}
          />
          <Numero
            titulo="Circuitos no mesmo eletroduto"
            ajuda="Contando este. Em 9, vale o fator de 9 a 11 circuitos."
            valor={r.circuitos}
            min={1}
            max={9}
            aoMudar={muda("circuitos")}
          />
          <Numero
            titulo="Temperatura ambiente"
            ajuda="A tabela é para 30 °C. De 5 em 5 graus, de 10 a 60 °C."
            valor={r.temperatura}
            min={10}
            max={60}
            passo={5}
            unidade="°C"
            aoMudar={(v) => muda("temperatura")(FATOR_TEMPERATURA[v] ? v : Math.round(v / 5) * 5)}
          />
          <Numero
            titulo="Queda de tensão máxima"
            ajuda="4% é o teto dos circuitos terminais, pelo guia da Prysmian."
            valor={r.quedaMaxPct}
            min={1}
            max={7}
            unidade="%"
            aoMudar={muda("quedaMaxPct")}
          />
        </div>
      </div>

      <div className="mt-6 rounded-lg bg-superficie px-4 py-3 text-[0.9rem]">
        Corrente de projeto:{" "}
        <span className="dados font-semibold">{ib.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} A</span>
      </div>

      <div className="mt-7">
        <button
          type="button"
          disabled={ib <= 0 || r.comprimentoM <= 0}
          onClick={() => {
            interagiu.current = true;
            setPronto(true);
          }}
          className="botao botao-secundario border-tinta disabled:opacity-40"
        >
          Ver o cabo e o disjuntor
        </button>
      </div>
    </div>
  );
}
