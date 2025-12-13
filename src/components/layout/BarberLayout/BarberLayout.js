import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidemenu from '../Sidemenu/Sidemenu';
import Header from '../Header/Header';
import styles from '../Layout.module.css'; 

function BarberLayout() {
    return (
        <div className={styles['layout-container']}>
            <Sidemenu />
            <main className={styles['content-area']}>
                <Header />
                <div className={styles['page-content']}>
                    <Outlet /> 
                </div>

            </main>
        </div>
    );
}

export default BarberLayout;