import platesServices from "../../services/plates.jsx"
import styles from "./page.module.css"
import Loading from "../loading/page.jsx"
import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { LuShoppingCart } from "react-icons/lu";
import { FaCartPlus } from "react-icons/fa";
import PlateCard from "../../components/plateCard/plateCard.jsx"
import PlatePopup from "../../components/platePopup/platePopup.jsx"
import { useCartContext } from "../../contexts/useCartContext.jsx"
import ToastMessage from "../../components/toastMessage/toastMessage.jsx"

export default function Plates() {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { getAvailablePlates, platesList, platesLoading, refetchPlates } = platesServices(authData?.token)
    const [plateSelected, setPlateSelected] = useState(null)
    const [ isSelectionMode, setIsSelectionMode ] = useState(false)
    const [ platesToAddList, setPlatesToAddList ] = useState([])
    const [ selectedSort, setSelectedSort ] = useState("any")
    const [ nameToSearch, setNameToSearch ] = useState('')
    const { addToCart } = useCartContext()
    const [toast, setToast] = useState({
            visible: false,
            message: "",
            type: 'success'
    })

    const hideToast = () => {
        setToast((prev) => ({
            ...prev,
            visible: false,
        }))
    }

    const handleSelectedPlate = (plate) => {
        setPlateSelected(plate)
    }

    const handleClosePopup = () => {
        setPlateSelected(null)
    }

    const handleAddToCart = (itemToAdd) => {
        addToCart(itemToAdd);
        if (plateSelected) {
            handleClosePopup()
        }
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

    const handleAddClick = (plate) => {
        if (platesToAddList.some(p => p._id === plate._id)) {
            const newList = platesToAddList.filter(p => p._id !== plate._id)
            setPlatesToAddList(newList)
        } else {
            setPlatesToAddList([...platesToAddList, plate])
        }
    }

    const handleConfirmAddMany = (platesList) => {
        try {
            if (platesList.length === 0) {
                throw new Error("Nenhum prato selecionado")
            }

            platesList.forEach(plate => {
                addToCart(plate)
            });

            setIsSelectionMode(false)
            setPlatesToAddList([])

            setToast({
                visible:true,
                type:"success",
                message:`${platesList.length} items adicionados ao carrinho!`
            })
        } catch (error) {
            setToast({
                visible:true,
                type:"error",
                message: error.message || `Erro ao adicionar items ao carrinho`
            })
        }
    }

    const handleCancelAddMany = () => {
        setIsSelectionMode(false)
        setPlatesToAddList([])
    }

    console.log(platesToAddList);
    
    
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

                        { isSelectionMode ? (
                            <div className={styles.selectionBtnsContainer}>
                                <button className={styles.addManyConfirmBtn} onClick={() => {handleConfirmAddMany(platesToAddList)}}>Confirm</button>
                                <button className={styles.addManyCancelBtn} onClick={handleCancelAddMany}>Cancel</button>
                            </div>
                        ) : (
                            <button className={styles.addManyBtn} onClick={() => setIsSelectionMode(true)}><FaCartPlus/>Add Many</button>
                        ) }
                    </div>

                    { isSelectionMode ? (
                            <div className={styles.selectionMsg}>
                                <b>Click on the plates you wish to add to your cart and then confirm</b>
                            </div>
                        ) : (
                            null
                        ) }

                    <div className={styles.platesContainer}>
                        {sortedPlates.map((plate) => (
                            <div key={plate._id} className={`${styles.cardContainer} ${platesToAddList.some(p => p._id === plate._id) ? styles.addManySelected : null}`} onClick={() => { 
                                if (isSelectionMode) {
                                    handleAddClick(plate)
                                } else {
                                    handleSelectedPlate(plate)
                                }
                             }}>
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

            <ToastMessage visible={toast.visible} onHide={hideToast} type={toast.type} message={toast.message}/>
        </>
    )
}