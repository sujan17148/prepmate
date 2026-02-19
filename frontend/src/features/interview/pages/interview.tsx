import { useParams } from 'react-router-dom';

export default function Interview() {
  const { id: interviewId } = useParams();
  return <h1>interview page</h1>;
}
