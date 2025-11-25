/*
import React from 'react'
import UserCard from '../userCard/UserCard'
import { useSelector } from 'react-redux'
import '../listeCardUser/ListeCardUser.css'

const ListeCardUsers = () => {
  const users = useSelector((state) => state.adminReducer.users);
  
  return (
    <div className="liste-users-container">
      {users.map((user) => (
        <UserCard key={user._id} user={user}/>
      ))}
    </div>
  )
}

export default ListeCardUsers */


// components/listeCardUser/ListeCardUser.jsx
import React, { useState } from 'react'
import UserCard from '../userCard/UserCard'
import { useSelector } from 'react-redux'
import { Form, InputGroup, Button } from 'react-bootstrap'
import '../listeCardUser/ListeCardUser.css'

const ListeCardUsers = () => {
  const users = useSelector((state) => state.adminReducer.users);
  const [searchTerm, setSearchTerm] = useState('')

  // Fonction de filtrage des utilisateurs
  const filteredUsers = users.filter(user => {
    if (!searchTerm.trim()) return true
    
    const term = searchTerm.toLowerCase()
    const userName = user.name?.toLowerCase() || ''
    const userCareer = user.current_career_plan?.toLowerCase() || ''
    
    return userName.includes(term) || userCareer.includes(term)
  })

  return (
    <div className="liste-users-container">
      {/* Zone de recherche */}
      <div className="search-section">
        <InputGroup className="search-input-group">
          <InputGroup.Text className="search-icon">
            🔍
          </InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Rechercher par nom ou current career plan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <Button
              variant="outline-secondary"
              onClick={() => setSearchTerm('')}
              className="clear-search-btn"
            >
              ✕
            </Button>
          )}
        </InputGroup>
        
        {/* Indicateur de résultats */}
        <div className="search-results-info">
          <small className="text-muted">
            {filteredUsers.length} utilisateur(s) trouvé(s)
            {searchTerm && ` pour "${searchTerm}"`}
          </small>
        </div>
      </div>

      {/* Liste des utilisateurs filtrés */}
      <div className="users-grid">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <UserCard key={user._id} user={user}/>
          ))
        ) : (
          <div className="no-users-found">
            <p>Aucun utilisateur trouvé</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ListeCardUsers