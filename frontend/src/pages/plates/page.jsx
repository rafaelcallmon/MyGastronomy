import platesServices from "../../services/plates.jsx"
import styles from "./page.module.css"
import Loading from "../loading/page.jsx"
import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import PlateCard from "../../components/plateCard/plateCard.jsx"
import PlatePopup from "../../components/platePopup/platePopup.jsx"
import { useCartContext } from "../../contexts/useCartContext.jsx"

export default function Plates() {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { getAvailablePlates, platesList, platesLoading, refetchPlates } = platesServices(authData?.token)
    const [plateSelected, setPlateSelected] = useState(null)
    const [ selectedSort, setSelectedSort ] = useState("any")
    const [ nameToSearch, setNameToSearch ] = useState('')
    const { addToCart } = useCartContext()

    const handleSelectedPlate = (plate) => {
        setPlateSelected(plate)
    }

    const handleClosePopup = () => {
        setPlateSelected(null)
    }

    const handleAddToCart = (itemToAdd) => {
        addToCart(itemToAdd);
        handleClosePopup()
    }

    useEffect(() => {
        if (refetchPlates) {
            getAvailablePlates();
        }
    }, [refetchPlates]);

    if (!authData) {
        return <Navigate to="/auth" replace />;
    }

    if (!platesList) {
        return ( <Loading></Loading> )
    }

    const filteredPlates = platesList.filter(plate => {
        const checkName = plate.name.toLowerCase().includes(nameToSearch.toLowerCase())

        return checkName
    })

    const sortedPlates = [...filteredPlates].sort((a, b) => {
        if (selectedSort === "highestPrice") {
            return b.price - a.price
        } else if (selectedSort === "lowestPrice") {
            return a.price - b.price
        }
    })

    
    return (
        <> 
            <div className={styles.pageContainer}>
                <h1>Discover Our Plates</h1>

                <div className={styles.pageContent}>
                    <div className={styles.searchBar}>
                        <input className={styles.searchInput} type="text" name="" value={nameToSearch} onChange={(e) => {setNameToSearch(e.target.value); console.log(nameToSearch);
                        }} id="" placeholder="Search plate by name"/>
                    </div>

                    <div className={styles.optionsContainer}>
                        <div className={styles.filterContainer}>
                            <div className={styles.filter}>
                                <label htmlFor="">Sort by: </label>
                                <select name="selectedSort" id="selectedSort" value={selectedSort} onChange={(e) => {setSelectedSort(e.target.value)
                                }}>
                                    <option value="any">Any</option>
                                    <option value="highestPrice">Highet Price</option>
                                    <option value="lowestPrice">Lowest Price</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className={styles.platesContainer}>
                        {sortedPlates.map((plate) => (
                            <div key={plate._id} className={styles.cardContainer} onClick={() => { handleSelectedPlate(plate) }}>
                                <PlateCard plateData={plate}></PlateCard>
                            </div>
                        ))}
                    </div>

                    {plateSelected && (
                        <>
                            <PlatePopup plateData={plateSelected} onClose={handleClosePopup} onAddToCart={handleAddToCart}/>  
                        </>
                    )}
                </div>
            </div>
        </>
    )
}