import { useCallback, useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { openDeskApi, updateDeskApi } from "@/app/api/broadcast/broadcastApi"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { Team } from "@/app/api/team/team.types"
import { useDeskFeed, useHeroes, useScreenBattles } from "@/broadcast/feed"
import type { DeskEvent, ScreenId } from "@/broadcast/types"
import PageHeader from "@/components/admin/PageHeader"
import PageLoading from "@/components/admin/PageLoading"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useBattles } from "@/hooks/battle"
import { useTournamentRole } from "@/hooks/staff"
import { useTeamsByTournament } from "@/hooks/team"
import { useTournament } from "@/hooks/tournament"
import CloseTab from "./CloseTab"
import ControlTab from "./ControlTab"
import DesignTab from "./DesignTab"
import DraftAsk from "./DraftAsk"
import DraftTab from "./DraftTab"
import LivePanel from "./LivePanel"
import MatchPicker from "./MatchPicker"
import ObsTab from "./ObsTab"
import ResultStatus from "./ResultStatus"
import WaitTab from "./WaitTab"
import { useDraftMemory } from "./useDraftMemory"
import { useLiveDraft } from "./useLiveDraft"
import { useMatchResult } from "./useMatchResult"

const NO_TEAMS: Team[] = []
const NO_BATTLES: TBattle[] = []

const TABS = [
  ["control", "Control"],
  ["draft", "Draft"],
  ["cierre", "Cierre"],
  ["espera", "Espera"],
  ["diseno", "Diseño"],
  ["obs", "OBS"],
] as const

/** Al entrar a una sección se ve la pantalla que se maneja ahí. No cambia lo que está al aire. */
const TAB_SCREEN: Record<string, ScreenId> = { control: "marcador", draft: "draft", cierre: "resultado", espera: "espera" }

/** Pantallas que muestran las estadísticas de la partida. */
const RESULT_SCREENS: ReadonlySet<string> = new Set(["resultado", "mvp"])

function Desk({ id }: { id: string }) {
  const { data: tournament, isLoading } = useTournament(id)
  const mobile = tournament?.game === "Mobile Legends"
  const { role } = useTournamentRole(id)
  const { data: teams = NO_TEAMS } = useTeamsByTournament(id)
  const { data: battles = NO_BATTLES } = useBattles(id)
  const [opened, setOpened] = useState<"loading" | "ready" | "error">("loading")
  const { state: desk, put, online } = useDeskFeed(id, mobile && opened === "ready")
  const heroes = useHeroes()
  const screenBattles = useScreenBattles(id, mobile)
  const [screen, setScreen] = useState<ScreenId>("presentacion")
  const [tab, setTab] = useState("control")
  const sending = useRef(new Set<Promise<boolean>>())

  const open = useCallback(() => {
    setOpened("loading")
    openDeskApi(id)
      .then((state) => {
        put(state)
        if (state.activeOverlay !== "nada") setScreen(state.activeOverlay)
        setOpened("ready")
      })
      .catch(() => setOpened("error"))
  }, [id, put])

  useEffect(() => {
    if (id && mobile) open()
  }, [id, mobile, open])

  /** El cliente de red ya muestra el motivo si algo falla. */
  const send = useCallback(
    (event: DeskEvent) => {
      const task = updateDeskApi(id, event).then(
        (state) => {
          put(state)
          return true
        },
        () => false,
      )
      sending.current.add(task)
      void task.then(() => sending.current.delete(task))
      return task
    },
    [id, put],
  )
  const settled = useCallback(() => Promise.all(sending.current), [])
  // Aquí y no en la pestaña Draft: sigue leyendo aunque se cambie de pestaña.
  const memory = useDraftMemory(heroes.list)
  const live = useLiveDraft({ desk, memory, send })
  // También aquí: las estadísticas llegan aunque se esté en otra pestaña.
  const result = useMatchResult({
    id,
    desk,
    wanted: RESULT_SCREENS.has(screen) || RESULT_SCREENS.has(desk?.activeOverlay ?? ""),
    send,
    onDesk: put,
  })
  const goTo = (next: string) => {
    setTab(next)
    if (TAB_SCREEN[next]) setScreen(TAB_SCREEN[next])
  }

  if (isLoading) return <PageLoading />
  if (!mobile) return <p className="text-sm text-admin-muted">La transmisión está en los torneos de Mobile Legends.</p>
  if (!desk || !role) {
    return opened === "error" ? (
      <div role="alert" className="space-y-3 text-sm text-admin-muted">
        <p>No se pudo abrir la mesa.</p>
        <Button type="button" variant="outline" onClick={open}>Reintentar</Button>
      </div>
    ) : (
      <PageLoading />
    )
  }

  const accepted = teams.filter((team) => team.status === "active")
  const rosterOf = (teamId: string) => (teams.find((team) => team._id === teamId)?.players ?? []).filter(Boolean)

  const playerNames = Object.assign({}, ...teams.map((team) => team.playerNames)) as Record<string, string>

  return (
    <div className="mx-auto max-w-7xl space-y-5 text-admin-text">
      <PageHeader title="Transmisión" description="Prepara cada pantalla en la vista previa y ponla al aire cuando esté lista." />
      <MatchPicker id={id} desk={desk} battles={battles} teams={accepted} send={send} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:gap-8">
        <div className="min-w-0 self-start lg:sticky lg:top-0">
          <LivePanel
            desk={desk}
            heroes={heroes.map}
            battles={screenBattles}
            online={online}
            screen={screen}
            onScreen={setScreen}
            send={send}
          >
            <ResultStatus desk={desk} screen={screen} result={result} closing={tab === "cierre"} onClose={() => goTo("cierre")} send={send} />
          </LivePanel>
        </div>
        <Tabs value={tab} className="min-w-0" onValueChange={goTo}>
          <TabsList>
            {TABS.map(([value, label]) => <TabsTrigger key={value} value={value}>{label}</TabsTrigger>)}
          </TabsList>
          <TabsContent value="control"><ControlTab desk={desk} send={send} /></TabsContent>
          <TabsContent value="draft"><DraftTab desk={desk} teams={teams} playerNames={playerNames} heroes={heroes} send={send} memory={memory} live={live} /></TabsContent>
          <TabsContent value="cierre">
            <CloseTab id={id} desk={desk} heroes={heroes.map} battles={battles} role={role} rosterOf={rosterOf} playerNames={playerNames} result={result} send={send} settled={settled} onDesk={put} />
          </TabsContent>
          <TabsContent value="espera"><WaitTab desk={desk} battles={battles} send={send} /></TabsContent>
          <TabsContent value="diseno">
            <DesignTab desk={desk} send={send} />
          </TabsContent>
          <TabsContent value="obs"><ObsTab id={id} /></TabsContent>
        </Tabs>
      </div>
      <DraftAsk live={live} heroes={heroes} />
    </div>
  )
}

/** La `key` empieza de cero al pasar de un torneo a otro: así nunca queda a la vista la mesa del anterior. */
function AdminObsPage() {
  const { id = "" } = useParams()
  return <Desk key={id} id={id} />
}

export default AdminObsPage
