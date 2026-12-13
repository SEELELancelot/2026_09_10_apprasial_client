import {useEffect, useState} from "react";
import CryptoJS from 'crypto-js';
import {documentUrl, ExcelAddPassword, onlyOfficeServer} from "@/networkReuest/Myaxios";
import {history} from "@@/core/history";
import ROUTENAME from "../../../../config/routesName";
import {useModel} from "@umijs/max";
import {DocumentEditor} from "@onlyoffice/document-editor-react";
import {ScaleTransform} from "../../../../utils/ScaleTransform";


const MergeYearAppraisalRecordExcel = (props) => {
  const {initialState} = useModel('@@initialState');

  const officeMode = "view";

  const editorId = "Editor";
  const [loadError, setLoadError] = useState('');
  const onDocumentReady = function (event,data) {
    console.warn("Document is loaded")
  };

  useEffect(()=>{
    // ✨ 套用縮放修正
    ScaleTransform.apply();
    // 沒有登入
    if(Object.keys(initialState?.user || {}).length===0){
      return history.replace(ROUTENAME.Login);
    }
    const params = new URL(window.location.href).searchParams;
    const [document] = [params.get("document")];
    if (!document) {
      setLoadError('缺少合併文件資訊，請回到考核清單重新合併並開啟總表。');
      return;
    }
    try {
      const originalText = CryptoJS.AES.decrypt(document, ExcelAddPassword).toString(CryptoJS.enc.Utf8);
      if (!originalText || /[\\/]/.test(originalText) || !originalText.endsWith('.xlsx')) throw new Error('invalid filename');
      loadMergeExcel(originalText);
    } catch (_) {
      setLoadError('合併文件資訊無效，請回到考核清單重新開啟總表。');
    }
  },[]);


  const loadMergeExcel=async (excelName)=>{
    const pathName=`${documentUrl}/office/excel/EmployeeAppraisalExcelYear/${encodeURIComponent(excelName)}`;
    setTimeout(()=>{
      setdDocumentEditor(<DocumentEditor
        style={{ width: '100%', height: '100%' }} // ✅ 用 CSS 控制高度
        id={editorId}
        documentServerUrl={onlyOfficeServer}
        documentType="cell"
        config={{
          "document": {
            "fileType": "xlsx",
            "key": CryptoJS.SHA256(`${pathName}:${Date.now()}`).toString(),
            "title": excelName,
            "url": pathName,
            "permissions":{
          edit: false,
              chat:true,
            }
          },
          "editorConfig": {
            "mode": officeMode,

            "customization": {
              "anonymous": {
                "request": false,
              },

              "comments": true,
              "compactHeader": false,
              "compactToolbar": false,
              "compatibleFeatures": false,
              "help": false,
              "hideRightMenu": true,
              "hideRulers": true,
              "integrationMode": "embed",
              "logo": {
                "url": ""
              },
              "macros": true,
              "macrosMode": "Warn",
              "mentionShare": true,
              "mobileForceView": true,
              "plugins": false,
              "toolbarHideFileName": false,
              "toolbarNoTabs": false,
              // "unit": "cm",
              zoom: ScaleTransform.getOnlyOfficeZoom(1.1), // 可選擇放大 10%

            },
            "lang": "zh-tw",
            "user": {
              "id":initialState?.user?.USER_ID,
              "name": initialState?.user?.USER_NAME
            },
          },
        }}

        events_onDocumentReady={onDocumentReady}
        onLoadComponentError={onLoadComponentError}
      />)
    },300); //等一段時間載入
  }

  const onLoadComponentError = function (errorCode, errorDescription) {
    setLoadError(`ONLYOFFICE 載入失敗：${errorDescription || errorCode}`);
    switch (errorCode) {
      case -1: // Unknown error loading component
        console.log(errorDescription);
        break;
      case -2: // Error load DocsAPI from http://documentserver/
        console.log(errorDescription);
        break;
      case -3: // DocsAPI is not defined
        console.log(errorDescription);
        break;
    }
  };

  const [documentEditor, setdDocumentEditor] = useState(null);

  return (
    <div
      className="editor-wrapper"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: "hidden",
        background: "#fff",
      }}
    >
      {loadError ? <div role="alert" style={{padding: 24}}>{loadError}</div> : documentEditor}
    </div>
  )
}
export default MergeYearAppraisalRecordExcel;
