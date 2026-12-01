import { useEffect, useState } from "react"
import styles from "./page.module.css"
import usersServices from "../../../services/users"
import Loading from "../../loading/page.jsx"
import UserCard from "../../../components/userCard/userCard.jsx"

export default function AdminUsersPage() {
    const [searchValue, setSearchValue] = useState("")
    const authData = JSON.parse(localStorage.getItem('auth'))
    const [valueToSearch, setValueToSearch] = useState('')
    const [ selectedRole, setSelectedRole ] = useState('all')
    const [ selectedSort, setSelectedSort ] = useState('newest')
    const { getAllUsers, getUserById, refetchUsers, usersLoading, usersList } = usersServices(authData?.token)

    useEffect(() => {
        if (refetchUsers) {
            getAllUsers()
        }
    }, [refetchUsers])

    if (usersLoading) {
        return <Loading></Loading>
    }
    
    console.log(selectedSort);
    
    const filteredUsers = usersList.filter(user => {
        const checkSearch = user.email.toLowerCase().includes(valueToSearch.toLowerCase()) || user.fullname.toLowerCase().includes(valueToSearch.toLowerCase()) 

        const checkRole = selectedRole === 'all' ? true : user.role === selectedRole

        return checkSearch && checkRole
    })

    const sortedUsers = [...filteredUsers].sort((a, b) => {
        if (selectedSort === 'name') {
            console.log("true");
            
            return a.fullname.localeCompare(b.fullname, 'pt-BR')
        } else if (selectedSort === 'nameReverse') {
            console.log("true");
            
            return b.fullname.localeCompare(a.fullname, 'pt-BR')
        }
    })

    return (
        <>
            <div className={styles.pageContainer}>
                <h1>Users Admin Panel</h1>

                <div className={styles.searchBar}>
                    <input type="text" placeholder="Search a user by name or email" className={styles.searchInput} onChange={(e) => setValueToSearch(e.target.value)}/>
                </div>

                <div className={styles.filterContainer}>
                    <div className={styles.filter}>
                        <label htmlFor="">Sort by:</label>
                        <select name="sort" id="sort" value={selectedSort} onChange={(e) => setSelectedSort(e.target.value)}>
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="name">Name (A - Z)</option>
                            <option value="nameReverse">Name (Z - A)</option>
                        </select>
                    </div>

                    <div className={styles.filter}>
                        <label htmlFor="">Role:</label>
                        <select name="role" id="role" value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                            <option value="all">All</option>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>

                <div className={styles.usersContainer}>
                    
                    {sortedUsers.map(user => {
                        return (
                            <UserCard user={user} key={user._id}></UserCard>
                        )
                    })}
                </div>
            </div>
        </>
    )
}