import React from 'react'
import { NewsCard } from '../components/ui/NewsCard'
import { WorksCard } from '../components/ui/WorksCard'
import { InfoCard } from '../components/ui/InfoCard'
import work from '../assets/images/work.jpg'
import art from '../assets/images/art.jpg'
import '../App.css'
import { useAuth } from '../features/auth/useAuth'
import { useNavigate } from 'react-router-dom'

export function IndexPage() {

  const { user } = useAuth();
  const navigate = useNavigate()

  if (user) {
    navigate('/home')
  }

  return (
    <>
    <section className="news-section">
        <NewsCard/>
    </section>
    <section className="works-info-section">
        <WorksCard image={work}/>
        <WorksCard image={art}/>
        <InfoCard />
    </section>
  </>
  )
}

