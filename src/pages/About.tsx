// This file is no longer the active /about page.
// The manifesto content lives at /why; the maker's page lives at /about (AboutPage.tsx).
import { Navigate } from 'react-router-dom'
export default function About() { return <Navigate to="/why" replace /> }
