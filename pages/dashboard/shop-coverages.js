import React, { useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { hasPermission, NEXT_IMAGE_BASE_URL, PERMISSION } from "@/utils";

import CoverageContainer from "@/component/new-components/CoverageContainer";
import ShopCoverageQuoteSelectedModal from "@/component/new-components/ShopCoverageQuoteSelectedModal";
import PendingL1QuestionModal from "@/component/v3/Modal/PendingL1QuestionModal";

import StateContext from "@/StateContext";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";
import EmptyCardModal from "@/component/v3/BIDashboard/EmptyCardModal";
import L1QuestionContext from "@/ContextAPI/L1Question";
import dashboardStyle from "./DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import { getAllProductsByPolicyChannel } from "@/services/productService";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

export default function ShopCoverages() {
  const { productList, currentCompanyPermission, currentProduct, currentClient } =
    useContext(StateContext);
  const router = useRouter();
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [showQuoteSelectedModal, setShowQuoteSelectedModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showL1Question, setShowL1Question] = useState(false);
  const [productImmediatePurchaseMap, setProductImmediatePurchaseMap] =
    useState({});
  const [showImmediatePurchaseOnly, setShowImmediatePurchaseOnly] =
    useState(false);

  const {
    setCurrentClient,
    setCurrentClientId,
    currentClientId,
    setCurrentProductId,
    setCurrentProduct,
  } = useContext(StateContext);
  const { getL1QuestionsByProductIdAPI } = useContext(L1QuestionContext);
  const canAccessPage = hasPermission(
    currentCompanyPermission,
    PERMISSION.SHOP_COVERAGE,
  );

  useEffect(() => {
    if (!canAccessPage) return;
    if (!currentClientId) {
      const client = JSON.parse(sessionStorage.getItem("currentClient"));
      if (client) {
        setCurrentClient(client);
        setCurrentClientId(client.id);
      } else {
        router.push("/dashboard/login");
      }
    }
  }, [canAccessPage, currentClientId]);

  useEffect(() => {
    if (!canAccessPage) return;
    const fetchAllProducts = async () => {
      try {
        const response = await getAllProductsByPolicyChannel();
        const products = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];

        const immediatePurchaseMap = products.reduce((acc, product) => {
          if (product?.id != null) {
            acc[product.id] = Boolean(product?.immediate_purchase);
          }
          return acc;
        }, {});

        setProductImmediatePurchaseMap(immediatePurchaseMap);
      } catch (error) {
        setProductImmediatePurchaseMap({});
      }
    };

    fetchAllProducts();
  }, [canAccessPage]);

  const handleOpenProductModal = (item) => {
    trackDashboardCta(MIXPANEL_EVENTS.BUY_NOW_PRODUCT_CLICKED, {
      user_id: currentClient?.id,
      product_id: item?.id,
    });
    if (!hasPermission(currentCompanyPermission, PERMISSION.WRITE_QUOTE)) {
      setShowPermissionModal(true);
      return;
    }
    setSelectedProduct(item);
    setCurrentProductId(item.id);
    setCurrentProduct(item);
    getL1QuestionsByProductIdAPI(item?.id);
    setShowL1Question(false);
    setIsProductModalOpen(true);
  };

  const coverageProducts = useMemo(() => {
    const allProducts = (productList || []).map((item) => ({
      ...item,
      immediate_purchase:
        productImmediatePurchaseMap[item.id] ??
        Boolean(item?.immediate_purchase),
      image:
        item.image ||
        `https://${NEXT_IMAGE_BASE_URL}/productIcons/liability/dAndO_icon.svg`,
    }));

    if (!showImmediatePurchaseOnly) {
      return allProducts;
    }

    return allProducts.filter((item) => Boolean(item?.immediate_purchase));
  }, [productList, productImmediatePurchaseMap, showImmediatePurchaseOnly]);

  const handleEmptyQuoteSelection = () => {
    setIsProductModalOpen(false);
    setShowL1Question(false);
    setShowQuoteSelectedModal(true);
  };

  return (
    <>
      <Head>
        <title>Shop Coverages | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate activeMenu={PERMISSION.SHOP_COVERAGE}>
          <PoliciesOverview
            title="Your Insurance Shop"
            description="Find policies that fit your business, save them, and come back when you’re ready"
            breadcrumbLabel="SHOP"
            metrics={[]}
            actions={[
              {
                label: "Talk to an Expert",
                variant: "outline",
                modalType: "contact-support",
              },
            ]}
          />
          <CoverageContainer
            products={coverageProducts}
            onBuy={handleOpenProductModal}
            showImmediatePurchaseOnly={showImmediatePurchaseOnly}
            onImmediatePurchaseToggle={setShowImmediatePurchaseOnly}
          />
          <PendingL1QuestionModal
            show={isProductModalOpen}
            handleClose={(value) => {
              setIsProductModalOpen(false);
              setShowL1Question(false);
              if (value && value !== "close") {
                const quote_uuid = value?.quote_uuid;
                const company_uuid = value?.company_uuid;

                router.push(
                  `/dashboard/shop-coverages/quotes?quote_uuid=${quote_uuid}&company_uuid=${company_uuid}`,
                );
              }
            }}
            showL1Question={showL1Question}
            setShowL1Question={setShowL1Question}
            disableRedirect={true}
            onEmptyQuoteSelection={handleEmptyQuoteSelection}
            heading={
              selectedProduct?.name
                ? `Get Quotes for ${selectedProduct.name}`
                : "Get Quotes in a Few Steps"
            }
          />
        </DashboardPermissionGate>
      </main>

      <ShopCoverageQuoteSelectedModal
        show={showQuoteSelectedModal}
        handleClose={() => setShowQuoteSelectedModal(false)}
        currentProduct={currentProduct || selectedProduct}
      />

      <EmptyCardModal
        show={showPermissionModal}
        handleClose={() => setShowPermissionModal(false)}
      />
    </>
  );
}
