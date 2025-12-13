import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidemenu from '../AdminSidemenu/AdminSidemenu'; 
import Header from '../AdminHeader/AdminHeader';
import styles from '../Layout.module.css';

function AdminLayout() {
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

export default AdminLayout;