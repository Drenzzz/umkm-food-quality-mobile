import { Navigate, useParams } from "react-router-dom"


export default function HistoryDetailPage() {
  const { detectionId } = useParams()

  if (!detectionId) {
    return <Navigate to="/app/history" replace />
  }

  return <Navigate to={`/app/result/${detectionId}`} replace />
}
