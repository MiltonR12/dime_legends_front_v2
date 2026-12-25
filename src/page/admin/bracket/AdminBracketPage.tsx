import { useParams } from "react-router-dom"
import BracketCanvas from "@/components/bracket/BracketCanvas"

function AdminBracketPage() {
  const { id } = useParams()
  if (!id) return null

  return (
    <div className="h-[calc(100svh-5.5rem)] min-h-[32rem] w-full md:h-[calc(100svh-6.5rem)]">
      <h1 className="sr-only">Bracket</h1>
      <BracketCanvas tournamentId={id} />
    </div>
  )
}

export default AdminBracketPage
