import { lazy } from "react";

import React from "react";

import { RouteObject } from "react-router-dom";

import MinimalLayout from "../layout/MinimalLayout";

import Loadable from "../components/third-patry/Loadable";


const MainPages = Loadable(lazy(() => import("../pages/authentication/Login")));

const Landing = Loadable(lazy(() => import("../pages/Landing")));

const Registerages = Loadable(

    lazy(() => import("../pages/authentication/Register"))

);


const MainRoutes = (): RouteObject => {

    return {

        path: "/",

        element: <MinimalLayout />,

        children: [

            {

                path: "/",

                element: <Landing />,

            },

            {

                path: "/login",

                element: <MainPages />,

            },

            {

                path: "/signup",

                element: <Registerages />,

            },

            {

                path: "*",

                element: <Landing />,

            },

        ],
        

    };

};


export default MainRoutes;