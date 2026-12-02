"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Produto } from "@/lib/specs";
import {
  GRUPOS_BACKUP,
  RESPOSTAS_BACKUP,
  contaDoBackup,
  energiaNominalWh,
  montarProjetoBackup,
  type Carga,
  type RespostasBackup,
  type TensaoCasa,
} from "@/lib/simulador-backup";
import { Numero, Opcoes } from "@/components/simulador-campos";
import { ListaDeCompras } from "@/components/simulador-lista";

/**
 * O backup residencial do /simulador: bateria, inversor híbrido e placas. A
 * lógica mora em lib/simulador-backup.ts; aqui só há pergunta e tela. Todo
 * número é digitado pela pessoa — o site não tem ficha nem valor típico de
 * bateria, inversor ou placa —, e a lista sai só com especificação.
 */
type Exemplo = { id: string; titulo: string; descricao: string; cargas: Carga[] };

export function SimuladorBackup({
  base,
  exemplos = [],
  nota,
}: {
  base: Record<string, Produto>;
  /** Projetos de exemplo montados no build, com fichas do site. */
  exemplos?: Exemplo[];
  nota?: string;
}) {
  const [r, setR] = useState<RespostasBackup>(RESPOSTAS_BACKUP);
  const [exemplo, setExemplo] = useState("");
  const escolhido = exemplos.find((e) => e.id === exemplo);
  const [pronto, setPronto] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const interagiu = useRef(false);
  const projeto = useMemo(() => (pronto ? montarProjetoBackup(r, base) : null), [pronto, r, base]);
  const conta = contaDoBackup(r);
  const n = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 0 });

  useEffect(() => {
    if (interagiu.current) titulo.current?.focus();
  }, [pronto]);

  const mudaCarga = (i: number, campo: keyof Omit<Carga, "nome">) => (v: number) =>
    setR((a) => ({ ...a, cargas: a.cargas.map((x, j) => (j === i ? { ...x, [campo]: v } : x)) }));
  const muda = <K extends keyof RespostasBackup>(campo: K) => (v: RespostasBackup[K]) => setR((a) => ({ ...a, [campo]: v }));

  if (projeto) {
    return (
      <ListaDeCompras
        titulo={projeto.titulo}
        motivos={projeto.motivos}
        avisos={projeto.avisos}
        itens={projeto.itens}
        grupos={GRUPOS_BACKUP}
        nota="Todos os números de entrada são os que você informou. Bateria, inversor e placa são indicados entre as fichas do site; a placa só é indicada quando você informa a potência e as horas de sol."
        base={base}
        tituloRef={titulo}
        aoAjustar={() => {
          interagiu.current = true;
          setPronto(false);
        }}
        aoRefazer={() => {
          interagiu.current = true;
          setR(RESPOSTAS_BACKUP);
          setExemplo("");
          setPronto(false);
        }}
      />
    );
  }

  return (
    <div className="painel surgir p-5 sm:p-7">
      <h2 ref={titulo} tabIndex={-1} className="titulo-ui text-xl outline-none">
        O que precisa continuar ligado sem a rede
      </h2>
      <p className="mt-1 max-w-[70ch] text-[0.88rem] text-tinta-suave">
        Os watts estão na etiqueta de cada aparelho. Geladeira e freezer não
        funcionam o tempo todo: informe a porcentagem do tempo em que o motor
        fica ligado. Se a etiqueta de consumo traz kWh por mês, divida por 0,72
        para ter a média em watts e deixe o tempo em 100%. A partida é quantas
        vezes a potência o motor puxa ao ligar; sem motor, fica em 1.
      </p>

      {exemplos.length > 0 && (
        <div className="mt-5 rounded-lg border border-linha p-4">
          <Opcoes<string>
            titulo="Quer começar por um projeto de exemplo?"
            ajuda="Cada exemplo preenche a lista com aparelhos que têm ficha no site e o consumo que o fabricante declara. Depois é só ajustar."
            valor={exemplo}
            opcoes={[{ valor: "", rotulo: "Em branco" }, ...exemplos.map((e) => ({ valor: e.id, rotulo: e.titulo }))]}
            aoMudar={(v) => {
              setExemplo(v);
              const e = exemplos.find((x) => x.id === v);
              setR((a) => ({ ...a, cargas: e ? e.cargas : RESPOSTAS_BACKUP.cargas }));
            }}
          />
          {escolhido && (
            <p className="mt-3 max-w-[70ch] text-[0.85rem] text-tinta-suave">
              {escolhido.descricao} É um exemplo, e não uma medida do consumo de casa nenhuma. {nota}
            </p>
          )}
        </div>
      )}

      <div className="mt-5 space-y-6">
        {r.cargas.map((c, i) => (
          <fieldset key={c.nome} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <legend className="mb-2 text-[0.95rem] font-medium">
              {c.nome}
              {c.slug && (
                <>
                  {" · "}
                  <Link href={`/produtos/${c.slug}`} className="font-normal underline underline-offset-4">
                    ver a ficha
                  </Link>
                </>
              )}
            </legend>
            <Numero titulo="Quantos" valor={c.qtd} max={50} aoMudar={mudaCarga(i, "qtd")} />
            <Numero titulo="Watts de cada um" valor={c.potenciaW} max={10000} passo={10} unidade="W" aoMudar={mudaCarga(i, "potenciaW")} />
            <Numero titulo="Tempo ligado" valor={c.usoPct} max={100} passo={10} unidade="%" aoMudar={mudaCarga(i, "usoPct")} />
            <Numero titulo="Partida" valor={c.picoMult} min={1} max={10} unidade="×" aoMudar={mudaCarga(i, "picoMult")} />
          </fieldset>
        ))}

        <Numero
          titulo="Quantas horas sem rede o backup precisa cobrir?"
          valor={r.horas}
          min={1}
          max={72}
          unidade="h"
          aoMudar={muda("horas")}
        />

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-1 text-[0.95rem] font-medium">Bateria e inversor</legend>
          <p className="text-[0.82rem] text-tinta-suave sm:col-span-3">
            Os três números estão na ficha da bateria e na do inversor. Em 100%,
            100% e 0 W a conta dá o piso, sem desconto nenhum.
          </p>
          <Numero titulo="Profundidade de descarga" valor={r.dod} min={1} max={100} passo={5} unidade="%" aoMudar={muda("dod")} />
          <Numero titulo="Eficiência do inversor" valor={r.eficiencia} min={1} max={100} unidade="%" aoMudar={muda("eficiencia")} />
          <Numero titulo="Consumo do inversor sem carga" valor={r.consumoInversorW} max={500} passo={5} unidade="W" aoMudar={muda("consumoInversorW")} />
        </fieldset>

        <Opcoes<TensaoCasa>
          titulo="Em que tensão estão os aparelhos do backup?"
          ajuda="Decide quais inversores servem. A maioria sai numa tensão só."
          valor={r.tensaoCasa}
          opcoes={[
            { valor: "127", rotulo: "110 ou 127 V" },
            { valor: "220", rotulo: "220 V" },
            { valor: "ambas", rotulo: "As duas", detalhe: "Tomadas em 127 V e algum circuito em 220 V" },
          ]}
          aoMudar={muda("tensaoCasa")}
        />

        <Opcoes
          titulo="Já sabe a potência da placa e o sol do seu endereço?"
          ajuda="As placas entram na lista de qualquer jeito. Sem esses dois números, a lista mostra uma grade de possibilidades."
          valor={r.solar}
          opcoes={[
            { valor: false, rotulo: "Ainda não" },
            { valor: true, rotulo: "Sei os dois" },
          ]}
          aoMudar={muda("solar")}
        />
        {r.solar && (
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-1 text-[0.95rem] font-medium">Placas</legend>
            <p className="text-[0.82rem] text-tinta-suave sm:col-span-2">
              As horas de sol pleno mudam com o endereço e com o mês. O SunData,
              do CRESESB, dá o número por coordenada, em kWh/m² por dia; use o do
              pior mês.
            </p>
            <Numero titulo="Potência de cada placa" valor={r.placaWp} max={1000} passo={10} unidade="Wp" aoMudar={muda("placaWp")} />
            <Numero titulo="Horas de sol pleno por dia" valor={r.hsp} max={10} unidade="h" aoMudar={muda("hsp")} />
          </fieldset>
        )}
      </div>

      <div className="mt-6 rounded-lg bg-superficie px-4 py-3 text-[0.9rem]">
        Tudo ligado: <span className="dados font-semibold">{n(conta.simultaneaW)} W</span> · Média:{" "}
        <span className="dados font-semibold">{n(conta.totalW)} W</span> · Bateria para {n(r.horas)} h:{" "}
        <span className="dados font-semibold">{n(energiaNominalWh(r))} Wh</span>
      </div>

      <div className="mt-7">
        <button
          type="button"
          disabled={conta.mediaW <= 0}
          onClick={() => {
            interagiu.current = true;
            setPronto(true);
          }}
          className="botao botao-secundario border-tinta disabled:opacity-40"
        >
          Ver a bateria, o inversor e as placas
        </button>
      </div>
    </div>
  );
}
